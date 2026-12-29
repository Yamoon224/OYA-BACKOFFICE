import type { Metadata, Viewport } from 'next';
import { cookies, headers } from 'next/headers';
import type { ReactNode } from 'react';
import { Providers, Shell } from '@/features/shell/Shell';
import '@fontsource/fira-sans/400.css';
import '@fontsource/fira-sans/500.css';
import '@fontsource/fira-sans/700.css';
import './globals.css';

const name = 'OYA Réservation - Backoffice';
const description = 'L’outil de l’équipe pour suivre les réservations, les ressources et les statistiques.';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3001'),
  title: { default: name, template: `%s | ${name}` },
  description,
  applicationName: name,
  openGraph: { type: 'website', locale: 'fr_FR', siteName: name, title: name, description },
  twitter: { card: 'summary_large_image', title: name, description },
  // A private tool: it must not appear in search engines.
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Reading the headers renders pages on demand, which the CSP nonce requires.
  await headers();
  const dark = (await cookies()).get('backoffice_theme')?.value === 'dark';

  return (
    <html lang="fr" data-theme={dark ? 'dark' : 'light'}>
      <body>
        <Providers>
          <Shell dark={dark}>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
