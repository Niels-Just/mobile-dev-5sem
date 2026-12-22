/* ___ SearchContext __________________________________
    The search form's state (place, return place,
    dates, car type, driver age), held above the
    navigation so every screen sees the same search
    and nothing on the way to the booking resets it.
    User tests: the chosen place was lost on the way,
    and the booking asked for the dates again.
   ____________________________________________________*/

import { createContext, useContext, type ReactNode } from 'react';

import { useSearchForm } from '../hooks/useSearchForm';

type SearchContextValue = ReturnType<typeof useSearchForm>;

const SearchContext = createContext<SearchContextValue | null>(null);

export function SearchProvider({ children }: { children: ReactNode }) {
  return <SearchContext.Provider value={useSearchForm()}>{children}</SearchContext.Provider>;
}

export function useSearch(): SearchContextValue {
  const context = useContext(SearchContext);
  if (!context) throw new Error('useSearch must be used inside a SearchProvider');
  return context;
}
