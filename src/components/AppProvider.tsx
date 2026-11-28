'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { SearchEntry } from '@/types/content';
import { SearchDialog } from './SearchDialog';

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  openSearch: () => void;
  toast: (message: string) => void;
  toggleFullscreen: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useAppUI(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppUI must be used within AppProvider');
  return ctx;
}

export function AppProvider({
  children,
  searchIndex,
}: {
  children: React.ReactNode;
  searchIndex: SearchEntry[];
}) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [searchOpen, setSearchOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 5500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        window.localStorage.getItem('tradeflow.theme') || '"light"'
      );
      const initial = saved === 'dark' ? 'dark' : 'light';
      setTheme(initial);
      document.documentElement.dataset.theme = initial;
    } catch {
      document.documentElement.dataset.theme = 'light';
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try {
        window.localStorage.setItem('tradeflow.theme', JSON.stringify(next));
      } catch {
        toast('Preferences could not be saved in this browser.');
      }
      return next;
    });
  }, [toast]);

  const openSearch = useCallback(() => {
    setSearchOpen(true);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      toast('Fullscreen is unavailable in this browser.');
    }
  }, [toast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <AppContext.Provider
      value={{ theme, toggleTheme, openSearch, toast, toggleFullscreen }}
    >
      {children}
      <SearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        searchIndex={searchIndex}
      />
      {toastMessage && (
        <div
          role="status"
          className="no-print fixed bottom-6 right-6 left-6 sm:left-auto z-50 max-w-md rounded-lg border border-slate-700 bg-navy px-5 py-4 text-sm text-white shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </AppContext.Provider>
  );
}
