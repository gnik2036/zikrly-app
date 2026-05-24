import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { BUILT_IN_AZKAR, type Zikr } from "@/constants/azkar";

export interface ZikrSession {
  id: string;
  zikrId: string;
  zikrTextAr: string;
  count: number;
  targetCount: number;
  startedAt: string;
  completedAt?: string;
  isComplete: boolean;
}

export interface DailyRecord {
  date: string;
  totalCount: number;
  sessionsCompleted: number;
}

export interface WeeklyDay {
  day: string;
  arDay: string;
  count: number;
}

interface ZikrContextType {
  azkar: Zikr[];
  activeZikr: Zikr | null;
  currentSession: ZikrSession | null;
  sessions: ZikrSession[];
  dailyRecords: DailyRecord[];
  lifetimeCount: number;
  currentStreak: number;
  longestStreak: number;
  setActiveZikr: (zikr: Zikr) => void;
  startSession: (zikr: Zikr, target: number) => void;
  increment: () => void;
  resetSession: () => void;
  completeSession: () => void;
  toggleFavorite: (id: string) => Promise<void>;
  addCustomZikr: (zikr: Omit<Zikr, "id" | "isBuiltIn" | "createdAt">) => Promise<void>;
  updateCustomZikr: (id: string, updates: Partial<Zikr>) => Promise<void>;
  deleteCustomZikr: (id: string) => Promise<void>;
  reorderAzkar: (fromIndex: number, toIndex: number) => void;
  getTodayCount: () => number;
  getWeeklyData: () => WeeklyDay[];
  resetStats: () => Promise<void>;
  resetAllData: () => Promise<void>;
  exportData: () => string;
  importData: (json: string) => Promise<boolean>;
  isLoaded: boolean;
}

const ZikrContext = createContext<ZikrContextType>({} as ZikrContextType);

const AZKAR_KEY = "@zikrly_azkar";
const SESSIONS_KEY = "@zikrly_sessions";
const RECORDS_KEY = "@zikrly_records";
const LIFETIME_KEY = "@zikrly_lifetime";
const ACTIVE_SESSION_KEY = "@zikrly_active_session";

function todayKey(): string {
  return new Date().toISOString().split("T")[0];
}

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function ZikrProvider({ children }: { children: React.ReactNode }) {
  const [azkar, setAzkar] = useState<Zikr[]>([...BUILT_IN_AZKAR]);
  const [currentSession, setCurrentSession] = useState<ZikrSession | null>(null);
  const [sessions, setSessions] = useState<ZikrSession[]>([]);
  const [dailyRecords, setDailyRecords] = useState<DailyRecord[]>([]);
  const [lifetimeCount, setLifetimeCount] = useState(0);
  const [activeZikr, setActiveZikrState] = useState<Zikr | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(AZKAR_KEY),
      AsyncStorage.getItem(SESSIONS_KEY),
      AsyncStorage.getItem(RECORDS_KEY),
      AsyncStorage.getItem(LIFETIME_KEY),
      AsyncStorage.getItem(ACTIVE_SESSION_KEY),
    ]).then(([azkarRaw, sessionsRaw, recordsRaw, lifetimeRaw, activeRaw]) => {
      if (azkarRaw) {
        try {
          const stored = JSON.parse(azkarRaw) as Partial<Zikr>[];
          // Rebuild in stored order so user-set ordering is preserved
          const builtInMap = new Map(BUILT_IN_AZKAR.map((b) => [b.id, b]));
          const result: Zikr[] = [];
          const seenIds = new Set<string>();
          for (const item of stored) {
            if (!item.id) continue;
            const builtIn = builtInMap.get(item.id);
            if (builtIn) {
              // Use canonical built-in data, only carry over isFavorite
              result.push({ ...builtIn, isFavorite: item.isFavorite ?? false });
            } else if (item.isBuiltIn === false) {
              result.push(item as Zikr);
            }
            seenIds.add(item.id);
          }
          // Append any built-in azkar added after the last save
          for (const b of BUILT_IN_AZKAR) {
            if (!seenIds.has(b.id)) result.push(b);
          }
          setAzkar(result);
        } catch {
          // fall back to defaults
        }
      }
      if (sessionsRaw) {
        try { setSessions(JSON.parse(sessionsRaw)); } catch {}
      }
      if (recordsRaw) {
        try { setDailyRecords(JSON.parse(recordsRaw)); } catch {}
      }
      if (lifetimeRaw) {
        try { setLifetimeCount(parseInt(lifetimeRaw, 10) || 0); } catch {}
      }
      if (activeRaw) {
        try { setCurrentSession(JSON.parse(activeRaw)); } catch {}
      }
      setIsLoaded(true);
    });
  }, []);

  const persistAzkar = useCallback((list: Zikr[]) => {
    AsyncStorage.setItem(AZKAR_KEY, JSON.stringify(list)).catch(() => {});
  }, []);

  const persistSessions = useCallback((list: ZikrSession[]) => {
    AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(list.slice(-200))).catch(() => {});
  }, []);

  const persistRecords = useCallback((list: DailyRecord[]) => {
    AsyncStorage.setItem(RECORDS_KEY, JSON.stringify(list)).catch(() => {});
  }, []);

  const persistActiveSession = useCallback((session: ZikrSession | null) => {
    if (session) {
      AsyncStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session)).catch(() => {});
    } else {
      AsyncStorage.removeItem(ACTIVE_SESSION_KEY).catch(() => {});
    }
  }, []);

  const setActiveZikr = useCallback((zikr: Zikr) => {
    setActiveZikrState(zikr);
  }, []);

  const startSession = useCallback((zikr: Zikr, target: number) => {
    const session: ZikrSession = {
      id: generateId(),
      zikrId: zikr.id,
      zikrTextAr: zikr.textAr,
      count: 0,
      targetCount: target,
      startedAt: new Date().toISOString(),
      isComplete: false,
    };
    setCurrentSession(session);
    persistActiveSession(session);
    setActiveZikrState(zikr);
  }, [persistActiveSession]);

  const increment = useCallback(() => {
    setCurrentSession((prev) => {
      if (!prev || prev.isComplete) return prev;
      const next = { ...prev, count: prev.count + 1 };
      persistActiveSession(next);

      setDailyRecords((records) => {
        const today = todayKey();
        const idx = records.findIndex((r) => r.date === today);
        let updated: DailyRecord[];
        if (idx >= 0) {
          updated = records.map((r, i) =>
            i === idx ? { ...r, totalCount: r.totalCount + 1 } : r
          );
        } else {
          updated = [...records, { date: today, totalCount: 1, sessionsCompleted: 0 }];
        }
        persistRecords(updated);
        return updated;
      });

      setLifetimeCount((lc) => {
        const next2 = lc + 1;
        AsyncStorage.setItem(LIFETIME_KEY, String(next2)).catch(() => {});
        return next2;
      });

      return next;
    });
  }, [persistActiveSession, persistRecords]);

  const completeSession = useCallback(() => {
    setCurrentSession((prev) => {
      if (!prev) return null;
      const completed: ZikrSession = {
        ...prev,
        isComplete: true,
        completedAt: new Date().toISOString(),
      };

      setSessions((s) => {
        const updated = [completed, ...s];
        persistSessions(updated);
        return updated;
      });

      setDailyRecords((records) => {
        const today = todayKey();
        const idx = records.findIndex((r) => r.date === today);
        let updated: DailyRecord[];
        if (idx >= 0) {
          updated = records.map((r, i) =>
            i === idx ? { ...r, sessionsCompleted: r.sessionsCompleted + 1 } : r
          );
        } else {
          updated = [...records, { date: today, totalCount: prev.count, sessionsCompleted: 1 }];
        }
        persistRecords(updated);
        return updated;
      });

      persistActiveSession(null);
      return null;
    });
  }, [persistSessions, persistRecords, persistActiveSession]);

  const resetSession = useCallback(() => {
    setCurrentSession((prev) => {
      if (!prev) return null;
      const reset = { ...prev, count: 0, isComplete: false };
      persistActiveSession(reset);
      return reset;
    });
  }, [persistActiveSession]);

  const toggleFavorite = useCallback(async (id: string) => {
    setAzkar((prev) => {
      const updated = prev.map((z) =>
        z.id === id ? { ...z, isFavorite: !z.isFavorite } : z
      );
      persistAzkar(updated);
      return updated;
    });
  }, [persistAzkar]);

  const addCustomZikr = useCallback(async (data: Omit<Zikr, "id" | "isBuiltIn" | "createdAt">) => {
    const zikr: Zikr = {
      ...data,
      id: generateId(),
      isBuiltIn: false,
      createdAt: new Date().toISOString(),
    };
    setAzkar((prev) => {
      const updated = [...prev, zikr];
      persistAzkar(updated);
      return updated;
    });
  }, [persistAzkar]);

  const updateCustomZikr = useCallback(async (id: string, updates: Partial<Zikr>) => {
    setAzkar((prev) => {
      const updated = prev.map((z) => (z.id === id ? { ...z, ...updates } : z));
      persistAzkar(updated);
      return updated;
    });
  }, [persistAzkar]);

  const deleteCustomZikr = useCallback(async (id: string) => {
    setAzkar((prev) => {
      const updated = prev.filter((z) => z.id !== id);
      persistAzkar(updated);
      return updated;
    });
  }, [persistAzkar]);

  const reorderAzkar = useCallback((fromIndex: number, toIndex: number) => {
    setAzkar((prev) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length ||
        fromIndex === toIndex
      ) {
        return prev;
      }
      const list = [...prev];
      const [item] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, item);
      persistAzkar(list);
      return list;
    });
  }, [persistAzkar]);

  const getTodayCount = useCallback(() => {
    const today = todayKey();
    return dailyRecords.find((r) => r.date === today)?.totalCount ?? 0;
  }, [dailyRecords]);

  const getWeeklyData = useCallback((): WeeklyDay[] => {
    // Short English abbreviations
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    // Short Arabic day names WITHOUT the definite article "ال"
    // so they display correctly as 3-char abbreviations in the chart
    const arDays = ["أحد", "اثن", "ثلا", "أرب", "خمس", "جمع", "سبت"];
    const result: WeeklyDay[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split("T")[0];
      const record = dailyRecords.find((r) => r.date === key);
      result.push({
        day: days[d.getDay()],
        arDay: arDays[d.getDay()],
        count: record?.totalCount ?? 0,
      });
    }
    return result;
  }, [dailyRecords]);

  const computeStreak = useCallback(() => {
    if (dailyRecords.length === 0) return { current: 0, longest: 0 };
    const sorted = [...dailyRecords]
      .filter((r) => r.sessionsCompleted > 0)
      .sort((a, b) => b.date.localeCompare(a.date));

    if (sorted.length === 0) return { current: 0, longest: 0 };

    let current = 0;
    let longest = 0;
    let streak = 0;
    const today = todayKey();

    let prevDate: string | null = null;
    for (const rec of sorted) {
      if (!prevDate) {
        const diff = daysBetween(rec.date, today);
        if (diff > 1) break;
        streak = 1;
        prevDate = rec.date;
      } else {
        const diff = daysBetween(rec.date, prevDate);
        if (diff === 1) {
          streak++;
          prevDate = rec.date;
        } else break;
      }
    }
    current = streak;

    let tmpStreak = 1;
    const allSorted = [...dailyRecords]
      .filter((r) => r.sessionsCompleted > 0)
      .sort((a, b) => a.date.localeCompare(b.date));

    for (let i = 1; i < allSorted.length; i++) {
      const diff = daysBetween(allSorted[i - 1].date, allSorted[i].date);
      if (diff === 1) {
        tmpStreak++;
        if (tmpStreak > longest) longest = tmpStreak;
      } else {
        tmpStreak = 1;
      }
    }
    if (allSorted.length > 0 && longest === 0) longest = 1;

    return { current, longest: Math.max(longest, current) };
  }, [dailyRecords]);

  const { current: currentStreak, longest: longestStreak } = useMemo(
    () => computeStreak(),
    [computeStreak]
  );

  // Reset only stats/sessions — does NOT touch azkar or custom items
  const resetStats = useCallback(async () => {
    setSessions([]);
    setDailyRecords([]);
    setLifetimeCount(0);
    setCurrentSession(null);
    await Promise.all([
      AsyncStorage.setItem(SESSIONS_KEY, "[]"),
      AsyncStorage.setItem(RECORDS_KEY, "[]"),
      AsyncStorage.setItem(LIFETIME_KEY, "0"),
      AsyncStorage.removeItem(ACTIVE_SESSION_KEY),
    ]);
  }, []);

  // Full reset — clears everything including custom azkar and favorites
  const resetAllData = useCallback(async () => {
    const resetAzkar = BUILT_IN_AZKAR.map((z) => ({ ...z, isFavorite: false }));
    setAzkar(resetAzkar);
    setSessions([]);
    setDailyRecords([]);
    setLifetimeCount(0);
    setCurrentSession(null);
    setActiveZikrState(null);
    await Promise.all([
      AsyncStorage.setItem(AZKAR_KEY, JSON.stringify(resetAzkar)),
      AsyncStorage.setItem(SESSIONS_KEY, "[]"),
      AsyncStorage.setItem(RECORDS_KEY, "[]"),
      AsyncStorage.setItem(LIFETIME_KEY, "0"),
      AsyncStorage.removeItem(ACTIVE_SESSION_KEY),
    ]);
  }, []);

  const exportData = useCallback(() => {
    return JSON.stringify({
      version: 1,
      azkar: azkar.filter((z) => !z.isBuiltIn || z.isFavorite),
      sessions: sessions.slice(0, 100),
      dailyRecords,
      lifetimeCount,
      exportedAt: new Date().toISOString(),
    });
  }, [azkar, sessions, dailyRecords, lifetimeCount]);

  const importData = useCallback(async (json: string): Promise<boolean> => {
    try {
      const data = JSON.parse(json);
      if (!data.version) return false;

      const importedAzkar: Zikr[] = data.azkar ?? [];
      const importedSessions: ZikrSession[] = data.sessions ?? [];
      const importedRecords: DailyRecord[] = data.dailyRecords ?? [];
      const importedLifetime: number = data.lifetimeCount ?? 0;

      const merged = BUILT_IN_AZKAR.map((b) => {
        const saved = importedAzkar.find((s) => s.id === b.id);
        return saved ? { ...b, isFavorite: saved.isFavorite ?? false } : b;
      });
      const custom = importedAzkar.filter((s) => !s.isBuiltIn);

      const finalAzkar = [...merged, ...custom];
      setAzkar(finalAzkar);
      setSessions(importedSessions);
      setDailyRecords(importedRecords);
      setLifetimeCount(importedLifetime);

      await Promise.all([
        AsyncStorage.setItem(AZKAR_KEY, JSON.stringify(finalAzkar)),
        AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(importedSessions)),
        AsyncStorage.setItem(RECORDS_KEY, JSON.stringify(importedRecords)),
        AsyncStorage.setItem(LIFETIME_KEY, String(importedLifetime)),
      ]);
      return true;
    } catch {
      return false;
    }
  }, []);

  return (
    <ZikrContext.Provider
      value={{
        azkar,
        activeZikr,
        currentSession,
        sessions,
        dailyRecords,
        lifetimeCount,
        currentStreak,
        longestStreak,
        setActiveZikr,
        startSession,
        increment,
        resetSession,
        completeSession,
        toggleFavorite,
        addCustomZikr,
        updateCustomZikr,
        deleteCustomZikr,
        reorderAzkar,
        getTodayCount,
        getWeeklyData,
        resetStats,
        resetAllData,
        exportData,
        importData,
        isLoaded,
      }}
    >
      {children}
    </ZikrContext.Provider>
  );
}

function daysBetween(dateA: string, dateB: string): number {
  const a = new Date(dateA).getTime();
  const b = new Date(dateB).getTime();
  return Math.round(Math.abs(b - a) / (1000 * 60 * 60 * 24));
}

export function useZikr() {
  return useContext(ZikrContext);
}
