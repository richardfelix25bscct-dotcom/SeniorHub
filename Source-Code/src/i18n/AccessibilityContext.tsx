import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { loadAppSetting, saveAppSetting } from '../data/appSettings';

const FONT_SCALE_KEY = 'seniorhub_font_scale';
const FONT_SCALE_OPTIONS = [1, 1.2, 1.4] as const;
type FontScale = (typeof FONT_SCALE_OPTIONS)[number];

type AccessibilityContextValue = {
  fontScale: FontScale;
  fontScaleOptions: typeof FONT_SCALE_OPTIONS;
  preferenceLoadFailed: boolean;
  setFontScale: (fontScale: FontScale) => Promise<void>;
};

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [fontScale, setFontScaleState] = useState<FontScale>(1);
  const [preferenceLoadFailed, setPreferenceLoadFailed] = useState(false);

  useEffect(() => {
    loadAppSetting(FONT_SCALE_KEY)
      .then((savedScale) => {
        const parsedScale = Number(savedScale);
        const savedOption = FONT_SCALE_OPTIONS.find((option) => option === parsedScale);
        if (savedOption !== undefined) setFontScaleState(savedOption);
      })
      .catch((error: unknown) => {
        console.error('Unable to load saved text-size preference.', error);
        setPreferenceLoadFailed(true);
      });
  }, []);

  const setFontScale = useCallback(async (nextFontScale: FontScale) => {
    await saveAppSetting(FONT_SCALE_KEY, String(nextFontScale));
    setFontScaleState(nextFontScale);
    setPreferenceLoadFailed(false);
  }, []);

  const value = useMemo(() => ({
    fontScale,
    fontScaleOptions: FONT_SCALE_OPTIONS,
    preferenceLoadFailed,
    setFontScale,
  }), [fontScale, preferenceLoadFailed, setFontScale]);

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return context;
}
