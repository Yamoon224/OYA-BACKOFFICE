import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: import.meta.dirname },
  // The sign-in page used to have its own address.
  redirects: async () => [{ source: '/connexion', destination: '/', permanent: false }],
};

export default config;
