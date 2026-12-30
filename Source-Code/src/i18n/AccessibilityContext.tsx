import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';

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
    SecureStore.getItemAsync(FONT_SCALE_KEY)
      .then((savedScale) => {
        const parsedScale = Number(savedScale);
        const savedOption = FONT_SCALE_OPTIONS.find((option) => option === parsedScale);
        if (savedOption !== undefined) setFontScaleState(savedOption);
      })
      .catch(() => setPreferenceLoadFailed(true));
  }, []);

  const setFontScale = async (nextFontScale: FontScale) => {
    await SecureStore.setItemAsync(FONT_SCALE_KEY, String(nextFontScale));
    setFontScaleState(nextFontScale);
    setPreferenceLoadFailed(false);
  };

  const value = useMemo(() => ({
    fontScale,
    fontScaleOptions: FONT_SCALE_OPTIONS,
    preferenceLoadFailed,
    setFontScale,
  }), [fontScale, preferenceLoadFailed]);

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
