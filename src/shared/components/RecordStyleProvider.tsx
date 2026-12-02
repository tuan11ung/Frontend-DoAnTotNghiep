'use client';

import { createContext, useContext, type ReactNode } from 'react';

const RecordStyleContext = createContext(false);

/** Opt in a workspace and its portalled dialogs to the common record styles. */
export function RecordStyleProvider({ children }: { children: ReactNode }) {
  return <RecordStyleContext.Provider value>{children}</RecordStyleContext.Provider>;
}

export function useRecordStyle() {
  return useContext(RecordStyleContext);
}
