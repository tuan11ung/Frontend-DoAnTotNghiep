'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

const POPULAR_SPECIALTIES: string[] = ['Nhi khoa', 'Da liễu', 'Tai Mũi Họng', 'Tim mạch'];

/** Ô tìm kiếm nổi chồng lên mép dưới hero (margin âm kéo nó lên trên). */
export function QuickSearchBar() {
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const rawQuery = new FormData(e.currentTarget).get('query');
    let query = '';
    if (typeof rawQuery === 'string') {
      query = rawQuery.trim();
    }
    if (query.length > 0) {
      router.push(`/search?keyword=${encodeURIComponent(query)}`);
    } else {
      router.push('/search');
    }
  };

  return (
    <div className="relative z-10 mx-auto -mt-12 w-full max-w-4xl px-4 sm:px-6">
      <div className="rounded-2xl bg-white p-4 shadow-[0_18px_40px_-20px_rgba(13,100,232,0.25)] sm:p-5">
        <form
          role="search"
          onSubmit={handleSubmit}
          className="flex items-center gap-2 rounded-xl border border-brand-200 bg-white p-1.5 focus-within:border-brand-700"
        >
          <Search aria-hidden="true" className="ml-3 size-5 shrink-0 text-ink-muted" />
          <input
            aria-label="Tìm bệnh viện hoặc chuyên khoa"
            className="min-w-0 flex-1 bg-transparent px-2 py-3 text-base text-ink placeholder:text-ink-muted focus:outline-none"
            name="query"
            placeholder="Tìm bệnh viện hoặc chuyên khoa"
            type="text"
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-brand-700 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
          >
            Tìm kiếm
          </button>
        </form>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="mr-1 text-ink-muted">Hay được tìm:</span>
          {POPULAR_SPECIALTIES.map(specialty => (
            <button
              key={specialty}
              type="button"
              onClick={() => router.push(`/search?specialty=${encodeURIComponent(specialty)}`)}
              className="rounded-lg bg-surface px-3 py-1.5 font-semibold text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
            >
              {specialty}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
