'use client';

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type StorefrontViewMode = 'list' | 'map';

type StorefrontUiContextValue = {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  viewMode: StorefrontViewMode;
  setViewMode: (mode: StorefrontViewMode) => void;
  userLocationLabel: string;
  setUserLocationLabel: (value: string) => void;
  showMapToggle: boolean;
  setShowMapToggle: (value: boolean) => void;
};

const StorefrontUiContext = createContext<StorefrontUiContextValue | null>(null);

export function StorefrontUiProvider({ children }: { children: ReactNode }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<StorefrontViewMode>('list');
  const [userLocationLabel, setUserLocationLabel] = useState('Hamilton, ON');
  const [showMapToggle, setShowMapToggle] = useState(false);

  const value = useMemo(
    () => ({
      searchQuery,
      setSearchQuery,
      viewMode,
      setViewMode,
      userLocationLabel,
      setUserLocationLabel,
      showMapToggle,
      setShowMapToggle,
    }),
    [searchQuery, viewMode, userLocationLabel, showMapToggle],
  );

  return (
    <StorefrontUiContext.Provider value={value}>{children}</StorefrontUiContext.Provider>
  );
}

export function useStorefrontUi() {
  const context = useContext(StorefrontUiContext);
  if (!context) {
    throw new Error('useStorefrontUi must be used within StorefrontUiProvider');
  }
  return context;
}
