import { useId, type ReactNode } from 'react';
import { t } from '@/lib/i18n';

/** The mark of the site: a calendar page with its day ticked. */
function Mark() {
  const gradient = useId();
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="mx-auto size-16">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c4154f" />
          <stop offset="1" stopColor="#4338ca" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill={`url(#${gradient})`} />
      <rect x="10" y="13" width="28" height="25" rx="5" fill="#fff" />
      <path d="M17 9v8M31 9v8" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path d="M10 21h28" stroke="#c4154f" strokeWidth="2.5" />
      <path
        d="M17 29l5 5 9-9"
        fill="none"
        stroke="#c4154f"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Signed-out screens: what the tool is for beside the form, and the form alone on a phone. */
export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[7fr_5fr]">
      <aside className="relative hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/auth.webp" alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/10" />
        <div className="relative flex h-full flex-col justify-end gap-4 p-14 text-white">
          <p className="text-sm font-bold tracking-widest uppercase">{t.auth.kicker}</p>
          <p className="max-w-xl text-4xl leading-tight font-bold">{t.auth.headline}</p>
          <p className="max-w-lg text-white/85">{t.auth.text}</p>
          <ul className="space-y-1 text-sm">
            {t.auth.points.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <span aria-hidden className="size-2 shrink-0 rounded-full bg-[#f6c453]" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <div className="flex min-h-dvh items-center justify-center bg-surface p-4">
        <div className="w-full max-w-md rounded-2xl border border-muted/20 bg-background p-6 shadow-lg sm:p-8 [&_button[type=submit]]:w-full [&_button[type=submit]]:rounded-full [&_input]:rounded-full [&_input]:px-5">
          <Mark />
          <p className="mt-2 text-center text-sm font-bold tracking-[0.2em] uppercase">{t.auth.brand}</p>
          <h1 className="mt-4 text-center text-2xl font-bold">{title}</h1>
          <div aria-hidden className="mt-2 mb-5 h-0.5 bg-gradient-to-r from-[#c4154f] to-transparent" />
          {children}
        </div>
      </div>
    </div>
  );
}
