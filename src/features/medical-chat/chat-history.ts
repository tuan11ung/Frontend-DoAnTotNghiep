'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { isChatAnswer, type ChatAnswer } from './chat-api';

export interface ChatExchange {
  id: string;
  question: string;
  response: ChatAnswer;
}

const STORAGE_KEY = 'medconnect.medical-chat.history.v1';
const CHANGE_EVENT = 'medconnect:medical-chat-history';
export const HISTORY_LIMIT = 30;
let memoryFallback: string | undefined;

function snapshot(): string {
  if (memoryFallback !== undefined) return memoryFallback;
  try { return localStorage.getItem(STORAGE_KEY) ?? ''; } catch { return ''; }
}

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      memoryFallback = undefined;
      notify();
    }
  };
  window.addEventListener(CHANGE_EVENT, notify);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, notify);
    window.removeEventListener('storage', onStorage);
  };
}

export function parseChatHistory(raw: string): ChatExchange[] {
  try {
    const saved: unknown = JSON.parse(raw);
    if (!Array.isArray(saved)) return [];
    return saved.filter((entry: unknown): entry is ChatExchange => {
      if (!entry || typeof entry !== 'object') return false;
      const value = entry as Record<string, unknown>;
      return typeof value.id === 'string' && typeof value.question === 'string' && value.question.length <= 4000
        && isChatAnswer(value.response) && ('message' in value.response
          ? value.response.message.length <= 30000
          : value.response.answer.length <= 30000 && value.response.sources.length <= 10
            && value.response.sources.every(source => source.text.length <= 10000));
    }).slice(-HISTORY_LIMIT);
  } catch { return []; }
}

function saveHistory(exchanges: ChatExchange[]): boolean {
  const raw = JSON.stringify(exchanges.slice(-HISTORY_LIMIT));
  let persisted = true;
  try {
    if (exchanges.length) localStorage.setItem(STORAGE_KEY, raw);
    else localStorage.removeItem(STORAGE_KEY);
    memoryFallback = undefined;
  } catch {
    memoryFallback = raw;
    persisted = false;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return persisted;
}

export function appendChatHistory(question: string, response: ChatAnswer): boolean {
  const id = globalThis.crypto?.randomUUID?.() ?? Date.now() + '-' + Math.random().toString(36).slice(2);
  return saveHistory([...parseChatHistory(snapshot()), { id, question, response }]);
}

export function clearChatHistory(): boolean {
  return saveHistory([]);
}

export function useChatHistory() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => '');
  return useMemo(() => parseChatHistory(raw), [raw]);
}
