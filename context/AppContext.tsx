import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface CustomReminder {
  id: string;
  time: string;
  labelAr: string;
  labelEn: string;
  enabled: boolean;
}

export type TextSizeKey = "small" | "medium" | "large" | "xl";

export interface AppSettings {
  language: "ar" | "en";
  theme: "light" | "dark" | "system";
  textSize: TextSizeKey;
  haptics: boolean;
  sounds: boolean;
  completionEffects: boolean;
  defaultTarget: number;
  autoModeSpeed: number;
  keepAwake: boolean;
  morningReminder: boolean;
  morningTime: string;
  eveningReminder: boolean;
  eveningTime: string;
  customReminders: CustomReminder[];
  dailyGoal: number;
  onboardingComplete: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  language: "ar",
  theme: "system",
  textSize: "medium",
  haptics: true,
  sounds: false,
  completionEffects: true,
  defaultTarget: 33,
  autoModeSpeed: 1,
  keepAwake: false,
  morningReminder: false,
  morningTime: "07:00",
  eveningReminder: false,
  eveningTime: "18:00",
  customReminders: [],
  dailyGoal: 100,
  onboardingComplete: false,
};

const STORAGE_KEY = "@zikrly_settings";

interface AppContextType {
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  isLoaded: boolean;
}

const AppContext = createContext<AppContextType>({
  settings: DEFAULT_SETTINGS,
  updateSettings: async () => {},
  isLoaded: false,
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          try {
            const parsed = JSON.parse(raw) as Partial<AppSettings>;
            setSettings({ ...DEFAULT_SETTINGS, ...parsed });
          } catch {
            setSettings(DEFAULT_SETTINGS);
          }
        }
      })
      .finally(() => setIsLoaded(true));
  }, []);

  const updateSettings = useCallback(async (partial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  return (
    <AppContext.Provider value={{ settings, updateSettings, isLoaded }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
