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
    // Nền: 3rem trên cùng trong suốt (đè lên hero), phần dưới cùng màu tint với mục "Vì sao chọn".
    <div className="relative z-10 -mt-12" style={{ background: 'linear-gradient(to bottom, transparent 3rem, var(--color-tint) 3rem)' }}>
    <div style={{ animationDelay: '320ms' }} className="hero-fade-in mx-auto w-full max-w-4xl px-4 sm:px-6">
      <div className="rounded-2xl bg-white p-4 shadow-[0_18px_40px_-20px_rgba(23,44,102,0.25)] sm:p-5">
        <form
          role="search"
          onSubmit={handleSubmit}
          className="flex items-center gap-2 rounded-xl border border-primary/70 bg-white p-1.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-tint-border"
        >
          <Search aria-hidden="true" className="ml-3 size-5 shrink-0 text-primary" />
          <input
            aria-label="Tìm bệnh viện hoặc chuyên khoa"
            className="min-w-0 flex-1 bg-transparent px-2 py-3 text-base text-ink placeholder:text-ink-muted focus:outline-none"
            name="query"
            placeholder="Tìm bệnh viện hoặc chuyên khoa"
            type="text"
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-primary-pressed active:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Tìm kiếm
          </button>
        </form>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="mr-1 font-medium text-ink-muted">Hay được tìm:</span>
          {POPULAR_SPECIALTIES.map(specialty => (
            <button
              key={specialty}
              type="button"
              onClick={() => router.push(`/search?specialty=${encodeURIComponent(specialty)}`)}
              className="rounded-lg border border-tint-border bg-tint px-3 py-1.5 font-semibold text-primary transition-colors hover:bg-tint-border hover:text-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {specialty}
            </button>
          ))}
        </div>
      </div>
    </div>
    </div>
  );
}
