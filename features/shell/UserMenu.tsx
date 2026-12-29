'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { atLeast, useLogout } from '@/features/session/hooks';
import type { Role } from '@/lib/api/types';
import { roleLabels } from '@/lib/labels';
import { t } from '@/lib/i18n';
import { NavIcon } from './NavIcon';

/** Who is signed in, and what concerns that account. Opens upwards at the foot of the menu. */
export function UserMenu({
  user,
  placement,
  compact = false,
  onNavigate,
}: {
  user: { name: string; role: Role };
  placement: 'header' | 'sidebar';
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const logout = useLogout();
  const sidebar = placement === 'sidebar';

  useEffect(() => {
    if (!open) return;
    const away = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      root.current?.querySelector('button')?.focus();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('focusin', away);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('focusin', away);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const entry = 'flex min-h-11 w-full items-center gap-3 px-4 text-left hover:bg-surface';
  const leave = () => {
    setOpen(false);
    onNavigate?.();
  };

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${t.userMenu.label} : ${user.name}`}
        className={`flex min-h-12 items-center gap-2 rounded-lg px-3 text-left hover:bg-white/10 ${sidebar ? 'w-full' : ''}`}
        onClick={() => setOpen((value) => !value)}
      >
        <NavIcon name="user" />
        <span
          className={`min-w-0 leading-tight ${sidebar ? 'mr-auto' : 'max-sm:hidden'} ${compact ? 'md:sr-only' : ''}`}
        >
          <span className="block truncate">{user.name}</span>
          <span className="text-xs text-white/75">{roleLabels[user.role]}</span>
        </span>
        <span aria-hidden className={`text-xs ${compact ? 'md:hidden' : ''}`}>
          {open === sidebar ? '▼' : '▲'}
        </span>
      </button>
      {open && (
        <ul
          className={`absolute z-30 overflow-hidden rounded-xl border border-muted/25 bg-background py-1 text-text shadow-lg ${
            sidebar ? `bottom-full left-0 mb-2 ${compact ? 'w-56' : 'right-0'}` : 'top-full right-0 mt-2 w-56'
          }`}
        >
          <li>
            <Link href="/profil" className={entry} onClick={leave}>
              <NavIcon name="user" />
              {t.userMenu.profile}
            </Link>
          </li>
          {atLeast(user.role, 'admin') && (
            <li>
              <Link href="/parametres" className={entry} onClick={leave}>
                <NavIcon name="settings" />
                {t.menu.settings}
              </Link>
            </li>
          )}
          <li>
            <button type="button" className={`${entry} text-danger`} onClick={() => logout.mutate()}>
              <NavIcon name="logout" />
              {t.menu.signOut}
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
