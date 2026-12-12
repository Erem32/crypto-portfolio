import { createContext, useContext, useEffect, useState } from "react";

const SettingsContext = createContext(null);

const STORAGE_KEY = "crypto_sim_settings_v1";

const defaultSettings = {
  hideSmallPositions: false,
  showPortfolioSummary: true,
};

/** Saved preferences merged over the defaults; defaults if nothing valid is stored. */
function loadSettings() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (parsed && typeof parsed === "object") return { ...defaultSettings, ...parsed };
  } catch {
    // unreadable or malformed storage: fall back to the defaults
  }
  return defaultSettings;
}

export function SettingsProvider({ children }) {
  // Read storage once, before the first render. Loading it in an effect let the
  // save effect below write the defaults first, which reset the preferences on reload.
  const [settings, setSettings] = useState(loadSettings);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore quota errors
    }
  }, [settings]);

  function updateSetting(key, value) {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  function resetSettings() {
    setSettings(defaultSettings);
  }

  const value = {
    ...settings,
    updateSetting,
    resetSettings,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings must be used within SettingsProvider");
  }
  return ctx;
}
