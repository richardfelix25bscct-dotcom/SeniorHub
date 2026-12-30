"""Use Supabase Auth identities and apply row-level security.

Revision ID: 0001_initial_auth
Revises:
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0001_initial_auth"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.create_table(
        "roles",
        sa.Column("name", sa.String(length=32), nullable=False),
        sa.PrimaryKeyConstraint("name"),
    )
    op.create_table(
        "user_profiles",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("auth.users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("email", sa.String(length=320), nullable=False),
        sa.Column("full_name", sa.String(length=120), nullable=False),
        sa.Column("is_active", sa.Boolean(), server_default=sa.true(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_table(
        "user_roles",
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("role_name", sa.String(length=32), nullable=False),
        sa.ForeignKeyConstraint(
            ["role_name"],
            ["roles.name"],
            ondelete="RESTRICT",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["user_profiles.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("user_id", "role_name"),
    )
    op.create_table(
        "caregiver_relationships",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("senior_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("caregiver_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column(
            "status",
            sa.String(length=16),
            server_default="pending",
            nullable=False,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.CheckConstraint(
            "senior_id <> caregiver_id",
            name="ck_caregiver_relationship_distinct_users",
        ),
        sa.CheckConstraint(
            "status IN ('pending', 'approved', 'revoked')",
            name="ck_caregiver_relationship_status",
        ),
        sa.ForeignKeyConstraint(["caregiver_id"], ["user_profiles.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["senior_id"], ["user_profiles.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("senior_id", "caregiver_id", name="uq_caregiver_relationship_pair"),
    )
    op.create_index(
        "ix_caregiver_relationships_caregiver_status",
        "caregiver_relationships",
        ["caregiver_id", "status"],
        unique=False,
    )
    op.bulk_insert(
        sa.table("roles", sa.column("name", sa.String())),
        [{"name": "senior"}, {"name": "caregiver"}, {"name": "admin"}],
    )

    op.execute(
        """
        CREATE FUNCTION public.handle_seniorhub_user_insert()
        RETURNS trigger
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = ''
        AS $$
        DECLARE
          requested_role text;
          profile_name text;
        BEGIN
          requested_role := NEW.raw_user_meta_data ->> 'requested_role';
          IF requested_role IS NULL OR requested_role NOT IN ('senior', 'caregiver') THEN
            requested_role := 'senior';
          END IF;

          profile_name := btrim(coalesce(NEW.raw_user_meta_data ->> 'full_name', ''));
          IF length(profile_name) < 2 OR length(profile_name) > 120 THEN
            profile_name := 'SeniorHub user';
          END IF;

          INSERT INTO public.user_profiles (id, email, full_name)
          VALUES (NEW.id, NEW.email, profile_name);

          INSERT INTO public.user_roles (user_id, role_name)
          VALUES (NEW.id, requested_role);
          RETURN NEW;
        END;
        $$
        """
    )
    op.execute("REVOKE ALL ON FUNCTION public.handle_seniorhub_user_insert() FROM PUBLIC")

    op.execute(
        """
        CREATE TRIGGER seniorhub_user_created
        AFTER INSERT ON auth.users
        FOR EACH ROW EXECUTE FUNCTION public.handle_seniorhub_user_insert()
        """
    )
    op.execute(
        """
        CREATE FUNCTION public.handle_seniorhub_user_update()
        RETURNS trigger
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = ''
        AS $$
        DECLARE
          profile_name text;
        BEGIN
          profile_name := btrim(coalesce(NEW.raw_user_meta_data ->> 'full_name', ''));
          UPDATE public.user_profiles
          SET email = NEW.email,
              full_name = CASE
                WHEN length(profile_name) BETWEEN 2 AND 120 THEN profile_name
                ELSE full_name
              END,
              updated_at = now()
          WHERE id = NEW.id;
          RETURN NEW;
        END;
        $$
        """
    )
    op.execute("REVOKE ALL ON FUNCTION public.handle_seniorhub_user_update() FROM PUBLIC")

    op.execute(
        """
        CREATE TRIGGER seniorhub_user_updated
        AFTER UPDATE OF email, raw_user_meta_data ON auth.users
        FOR EACH ROW EXECUTE FUNCTION public.handle_seniorhub_user_update()
        """
    )

    op.execute(
        """
        INSERT INTO public.user_profiles (id, email, full_name)
        SELECT
          au.id,
          au.email,
          CASE
            WHEN length(btrim(coalesce(au.raw_user_meta_data ->> 'full_name', '')))
              BETWEEN 2 AND 120
              THEN btrim(au.raw_user_meta_data ->> 'full_name')
            ELSE 'SeniorHub user'
          END
        FROM auth.users AS au
        ON CONFLICT (id) DO NOTHING
        """
    )

    op.execute(
        """
        INSERT INTO public.user_roles (user_id, role_name)
        SELECT
          au.id,
          CASE
            WHEN au.raw_user_meta_data ->> 'requested_role' IN ('senior', 'caregiver')
              THEN au.raw_user_meta_data ->> 'requested_role'
            ELSE 'senior'
          END
        FROM auth.users AS au
        ON CONFLICT (user_id, role_name) DO NOTHING
        """
    )
    op.execute(
        """
        CREATE FUNCTION public.is_active_senior(target_user_id uuid)
        RETURNS boolean
        LANGUAGE sql
        STABLE
        SECURITY DEFINER
        SET search_path = ''
        AS $$
          SELECT EXISTS (
            SELECT 1
            FROM public.user_roles AS ur
            JOIN public.user_profiles AS up ON up.id = ur.user_id
            WHERE ur.user_id = target_user_id
              AND ur.role_name = 'senior'
              AND up.is_active
          );
        $$
        """
    )
    op.execute("REVOKE ALL ON FUNCTION public.is_active_senior(uuid) FROM PUBLIC")
    op.execute("GRANT EXECUTE ON FUNCTION public.is_active_senior(uuid) TO authenticated")
    op.execute(
        """
        REVOKE ALL ON public.roles, public.user_profiles, public.user_roles,
          public.caregiver_relationships FROM anon, authenticated, PUBLIC
        """
    )
    op.execute("GRANT USAGE ON SCHEMA public TO authenticated")
    op.execute(
        """
        GRANT SELECT ON public.roles, public.user_profiles, public.user_roles,
          public.caregiver_relationships TO authenticated
        """
    )
    op.execute("GRANT UPDATE (full_name) ON public.user_profiles TO authenticated")
    op.execute("GRANT INSERT ON public.caregiver_relationships TO authenticated")
    op.execute(
        "GRANT UPDATE (status, updated_at) ON public.caregiver_relationships TO authenticated"
    )
    op.execute("ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY")
    op.execute("ALTER TABLE public.roles FORCE ROW LEVEL SECURITY")
    op.execute("ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY")
    op.execute("ALTER TABLE public.user_profiles FORCE ROW LEVEL SECURITY")
    op.execute("ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY")
    op.execute("ALTER TABLE public.user_roles FORCE ROW LEVEL SECURITY")
    op.execute("ALTER TABLE public.caregiver_relationships ENABLE ROW LEVEL SECURITY")
    op.execute("ALTER TABLE public.caregiver_relationships FORCE ROW LEVEL SECURITY")
    op.execute(
        """
        CREATE POLICY roles_read_authenticated ON public.roles
          FOR SELECT TO authenticated USING (true)
        """
    )
    op.execute(
        """
        CREATE POLICY profiles_read_self ON public.user_profiles
          FOR SELECT TO authenticated USING (id = auth.uid())
        """
    )
    op.execute(
        """
        CREATE POLICY profiles_update_self ON public.user_profiles
          FOR UPDATE TO authenticated USING (id = auth.uid())
          WITH CHECK (id = auth.uid())
        """
    )
    op.execute(
        """
        CREATE POLICY user_roles_read_self ON public.user_roles
          FOR SELECT TO authenticated USING (user_id = auth.uid())
        """
    )
    op.execute(
        """
        CREATE POLICY caregiver_links_read_participant ON public.caregiver_relationships
          FOR SELECT TO authenticated
          USING (senior_id = auth.uid() OR caregiver_id = auth.uid())
        """
    )
    op.execute(
        """
        CREATE POLICY caregiver_links_request_self ON public.caregiver_relationships
          FOR INSERT TO authenticated
          WITH CHECK (
            caregiver_id = auth.uid()
            AND status = 'pending'
            AND public.is_active_senior(senior_id)
            AND EXISTS (
              SELECT 1 FROM public.user_roles AS ur
              WHERE ur.user_id = auth.uid() AND ur.role_name = 'caregiver'
            )
          )
        """
    )
    op.execute(
        """
        CREATE POLICY caregiver_links_approve_senior ON public.caregiver_relationships
          FOR UPDATE TO authenticated
          USING (senior_id = auth.uid() AND status = 'pending')
          WITH CHECK (senior_id = auth.uid() AND status = 'approved')
        """
    )
    op.execute(
        """
        CREATE POLICY caregiver_links_revoke_participant ON public.caregiver_relationships
          FOR UPDATE TO authenticated
          USING (senior_id = auth.uid() OR caregiver_id = auth.uid())
          WITH CHECK (
            (senior_id = auth.uid() OR caregiver_id = auth.uid())
            AND status = 'revoked'
          )
        """
    )


def downgrade() -> None:
    op.execute("DROP TRIGGER IF EXISTS seniorhub_user_updated ON auth.users")
    op.execute("DROP TRIGGER IF EXISTS seniorhub_user_created ON auth.users")
    op.execute("DROP FUNCTION IF EXISTS public.handle_seniorhub_user_update()")
    op.execute("DROP FUNCTION IF EXISTS public.handle_seniorhub_user_insert()")
    op.execute("DROP FUNCTION IF EXISTS public.is_active_senior(uuid)")
    op.drop_index(
        "ix_caregiver_relationships_caregiver_status",
        table_name="caregiver_relationships",
    )
    op.drop_table("caregiver_relationships")
    op.drop_table("user_roles")
    op.drop_table("user_profiles")
    op.drop_table("roles")
