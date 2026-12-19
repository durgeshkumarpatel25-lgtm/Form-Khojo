"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getDictionary, type Dictionary } from "@/lib/i18n";
import type { TrackedOpportunity, UserApplicationStatus } from "@/lib/types";

interface ReminderItem {
  opportunityId: string;
  slug: string;
  title: string;
  remindAtDate: string;
}

interface FormKhojoContextValue {
  language: string;
  setLanguage: (code: string) => void;
  dict: Dictionary;
  savedIds: string[];
  toggleSave: (id: string) => void;
  isSaved: (id: string) => boolean;
  recentSearches: string[];
  addRecentSearch: (q: string) => void;
  reminders: ReminderItem[];
  addReminder: (item: ReminderItem) => void;
  removeReminder: (opportunityId: string) => void;
  tracked: TrackedOpportunity[];
  upsertTracked: (entry: {
    opportunityId: string;
    slug: string;
    title: string;
    userEnteredStatus: UserApplicationStatus;
    officialStage: TrackedOpportunity["officialStage"];
    notes?: string;
  }) => void;
  clearLocalData: () => void;
}

const FormKhojoContext = createContext<FormKhojoContextValue | null>(null);

const STORAGE_KEYS = {
  lang: "fk_language",
  saved: "fk_saved_ids",
  recent: "fk_recent_searches",
  reminders: "fk_reminders",
  tracked: "fk_tracked_apps",
};

export function FormKhojoProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<string>("en");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [tracked, setTracked] = useState<TrackedOpportunity[]>([]);

  useEffect(() => {
    try {
      const l = localStorage.getItem(STORAGE_KEYS.lang);
      if (l) setLanguageState(l);
      const s = localStorage.getItem(STORAGE_KEYS.saved);
      if (s) setSavedIds(JSON.parse(s));
      const r = localStorage.getItem(STORAGE_KEYS.recent);
      if (r) setRecentSearches(JSON.parse(r));
      const rem = localStorage.getItem(STORAGE_KEYS.reminders);
      if (rem) setReminders(JSON.parse(rem));
      const tr = localStorage.getItem(STORAGE_KEYS.tracked);
      if (tr) setTracked(JSON.parse(tr));
    } catch {
      // Ignore storage read errors in restricted browsers
    }

    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore registration issues in unsupported/private contexts
      });
    }
  }, []);

  const setLanguage = useCallback((code: string) => {
    setLanguageState(code);
    try {
      localStorage.setItem(STORAGE_KEYS.lang, code);
    } catch {
      // noop
    }
  }, []);

  const toggleSave = useCallback((id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(next));
      } catch {
        // noop
      }
      return next;
    });
  }, []);

  const isSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);

  const addRecentSearch = useCallback((q: string) => {
    const clean = q.trim();
    if (clean.length < 2) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(
        0,
        8
      );
      try {
        localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(next));
      } catch {
        // noop
      }
      return next;
    });
  }, []);

  const addReminder = useCallback((item: ReminderItem) => {
    setReminders((prev) => {
      const next = [item, ...prev.filter((r) => r.opportunityId !== item.opportunityId)];
      try {
        localStorage.setItem(STORAGE_KEYS.reminders, JSON.stringify(next));
      } catch {
        // noop
      }
      return next;
    });
  }, []);

  const removeReminder = useCallback((opportunityId: string) => {
    setReminders((prev) => {
      const next = prev.filter((r) => r.opportunityId !== opportunityId);
      try {
        localStorage.setItem(STORAGE_KEYS.reminders, JSON.stringify(next));
      } catch {
        // noop
      }
      return next;
    });
  }, []);

  const upsertTracked = useCallback(
    (entry: {
      opportunityId: string;
      slug: string;
      title: string;
      userEnteredStatus: UserApplicationStatus;
      officialStage: TrackedOpportunity["officialStage"];
      notes?: string;
    }) => {
      setTracked((prev) => {
        const next: TrackedOpportunity[] = [
          { ...entry, updatedAt: new Date().toISOString() },
          ...prev.filter((t) => t.opportunityId !== entry.opportunityId),
        ];
        try {
          localStorage.setItem(STORAGE_KEYS.tracked, JSON.stringify(next));
        } catch {
          // noop
        }
        return next;
      });
    },
    []
  );

  const clearLocalData = useCallback(() => {
    setSavedIds([]);
    setRecentSearches([]);
    setReminders([]);
    setTracked([]);
    try {
      Object.values(STORAGE_KEYS).forEach((k) => {
        if (k !== STORAGE_KEYS.lang) localStorage.removeItem(k);
      });
    } catch {
      // noop
    }
  }, []);

  const dict = getDictionary(language);

  return (
    <FormKhojoContext.Provider
      value={{
        language,
        setLanguage,
        dict,
        savedIds,
        toggleSave,
        isSaved,
        recentSearches,
        addRecentSearch,
        reminders,
        addReminder,
        removeReminder,
        tracked,
        upsertTracked,
        clearLocalData,
      }}
    >
      {children}
    </FormKhojoContext.Provider>
  );
}

export function useFormKhojo() {
  const ctx = useContext(FormKhojoContext);
  if (!ctx) {
    throw new Error("useFormKhojo must be used inside FormKhojoProvider");
  }
  return ctx;
}
