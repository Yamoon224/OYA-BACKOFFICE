import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ForgotPassword, Login, ResetPassword, TwoFactorSetup } from '@/features/session/screens';
import { Providers, Shell } from '@/features/shell/Shell';
import { account, answer, location, open, router, sent } from './helpers';

vi.mock('qrcode', () => ({ default: { toDataURL: () => Promise.resolve('data:image/png;base64,x') } }));

describe('signing in', () => {
  it('asks for the second factor when the server requires it', async () => {
    answer('post', '/auth/login', { title: 'Code requis', code: 'two_factor_required' }, 422);
    const { user } = open(<Login />);
    await user.type(screen.getByLabelText('Adresse e-mail'), 'agent@example.com');
    await user.type(screen.getByLabelText('Mot de passe'), 'secret');
    await user.click(screen.getByRole('button', { name: 'Se connecter' }));

    const code = await screen.findByLabelText(/Code de vérification/);
    answer('post', '/auth/login', { user: account });
    await user.type(code, '123456');
    await user.click(screen.getByRole('button', { name: 'Se connecter' }));

    await waitFor(() => expect(router.push).toHaveBeenCalledWith('/'));
    expect(sent.at(-1)?.body).toMatchObject({ code: '123456' });
  });

  it('enrols a second factor and shows the recovery codes once', async () => {
    answer('get', '/me', { user: { ...account, two_factor_enabled: false } });
    answer('post', '/auth/two-factor/setup', { secret: 'ABC', otpauth_url: 'otpauth://totp/x' });
    answer('post', '/auth/two-factor/confirm', { recovery_codes: ['code-un', 'code-deux'] });
    const { user } = open(<TwoFactorSetup />);

    await user.click(screen.getByRole('button', { name: 'Commencer' }));
    expect(await screen.findByRole('img', { name: /QR code/ })).toBeVisible();
    await user.type(screen.getByLabelText('Code à 6 chiffres'), '123456');
    await user.click(screen.getByRole('button', { name: 'Activer' }));

    expect(await screen.findByText('code-deux')).toBeVisible();
  });

  it('handles a forgotten password', async () => {
    answer('post', '/auth/forgot-password', null, 204);
    const { user } = open(<ForgotPassword />);
    await user.type(screen.getByLabelText('Adresse e-mail'), 'agent@example.com');
    await user.click(screen.getByRole('button', { name: 'Envoyer le lien' }));

    expect(await screen.findByText(/Si un compte existe/)).toBeVisible();
  });

  it('sets a new password', async () => {
    location.search = new URLSearchParams({ email: 'agent@example.com', token: 'jeton' });
    answer('post', '/auth/reset-password', null, 204);
    const { user } = open(<ResetPassword />);
    await user.type(screen.getByLabelText(/Nouveau mot de passe/), 'un-mot-de-passe-long');
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));

    expect(await screen.findByText(/Mot de passe enregistré/)).toBeVisible();
  });
});

describe('menu', () => {
  const app = (
    <Providers>
      <Shell>page</Shell>
    </Providers>
  );

  it('shows only what the role may use, and signs out', async () => {
    answer('get', '/me', { user: { ...account, role: 'agent' } });
    answer('post', '/auth/logout', null, 204);
    const { user } = open(app);

    expect(await screen.findByRole('link', { name: 'Planning' })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Ressources' })).toBeNull();
    // One account menu in the top bar, one at the foot of the sidebar.
    const menus = screen.getAllByRole('button', { name: /^Mon compte/ });
    expect(menus).toHaveLength(2);
    await user.click(menus[0]!);
    expect(screen.getByRole('link', { name: 'Profil' })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Paramètres' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Déconnexion' }));

    // At the root, the sign-in form takes the place of the menu.
    expect(await screen.findByRole('button', { name: 'Se connecter' })).toBeVisible();
  });

  it('refuses a client account', async () => {
    answer('get', '/me', { user: { ...account, role: 'client' } });
    open(app);

    expect(await screen.findByText(/n’a pas accès au backoffice/)).toBeVisible();
  });

  it('shows the sign-in form at the root to a visitor', async () => {
    answer('get', '/me', { code: 'unauthenticated' }, 401);
    location.path = '/';
    open(app);

    expect(await screen.findByRole('button', { name: 'Se connecter' })).toBeVisible();
    expect(screen.queryByText('page')).toBeNull();
  });

  it('leaves public pages open', () => {
    answer('get', '/me', { code: 'unauthenticated' }, 401);
    location.path = '/mot-de-passe-oublie';
    open(app);

    expect(screen.getByText('page')).toBeVisible();
  });
});
