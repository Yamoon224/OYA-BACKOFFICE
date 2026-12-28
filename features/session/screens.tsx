'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { Button, Card, Failure, Field, Notice } from '@/components/ui';
import { ApiError } from '@/lib/api/client';
import { useLogin, usePasswordReset, useTwoFactor, useUser } from './hooks';

const text = (form: HTMLFormElement, name: string) => String(new FormData(form).get(name) ?? '');

export function Login() {
  const router = useRouter();
  const login = useLogin();
  const needsCode =
    login.error instanceof ApiError && ['two_factor_required', 'invalid_two_factor_code'].includes(login.error.code);
  const [codeStep, setCodeStep] = useState(false);
  if (needsCode && !codeStep) setCodeStep(true);

  return (
    <Card className="mx-auto max-w-sm">
      <h1 className="mb-4 text-xl font-bold">Backoffice</h1>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          login.mutate(
            {
              email: text(form, 'email'),
              password: text(form, 'password'),
              code: codeStep ? text(form, 'code') : undefined,
            },
            // If a second factor is still to be set up, the API says so on the first request.
            { onSuccess: () => router.push('/') },
          );
        }}
      >
        {login.error && <Notice tone="error">{login.error.message}</Notice>}
        <Field label="Adresse e-mail" name="email" type="email" autoComplete="username" required />
        <Field label="Mot de passe" name="password" type="password" autoComplete="current-password" required />
        {codeStep && (
          <Field
            label="Code de vérification"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            hint="Ou un code de secours."
            required
            autoFocus
          />
        )}
        <Button type="submit" className="w-full" disabled={login.isPending}>
          Se connecter
        </Button>
        <Link className="underline" href="/mot-de-passe-oublie">
          Mot de passe oublié ?
        </Link>
      </form>
    </Card>
  );
}

export function TwoFactorSetup() {
  const user = useUser();
  const { setup, confirm } = useTwoFactor();
  const [qr, setQr] = useState('');
  const url = setup.data?.otpauth_url;

  useEffect(() => {
    if (url) void QRCode.toDataURL(url, { margin: 2 }).then(setQr);
  }, [url]);

  if (confirm.data) {
    return (
      <Card className="mx-auto max-w-md space-y-3">
        <h1 className="text-xl font-bold">Codes de secours</h1>
        <p>Conservez-les en lieu sûr. Ils ne seront plus affichés.</p>
        <ul className="grid grid-cols-2 gap-1 font-mono">
          {confirm.data.recovery_codes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ul>
        <Link className="underline" href="/">
          Continuer
        </Link>
      </Card>
    );
  }

  if (user.data?.two_factor_enabled) {
    return <Notice tone="success">La double authentification est active sur ce compte.</Notice>;
  }

  return (
    <Card className="mx-auto max-w-md space-y-3">
      <h1 className="text-xl font-bold">Double authentification</h1>
      <p>Elle est obligatoire. Utilisez une application d’authentification sur votre téléphone.</p>
      {setup.error && <Failure error={setup.error} />}
      {!setup.data ? (
        <Button onClick={() => setup.mutate()} disabled={setup.isPending}>
          Commencer
        </Button>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            confirm.mutate(text(event.currentTarget, 'code'));
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {qr && <img src={qr} alt="QR code à scanner avec l’application" className="mx-auto size-48" />}
          <p className="break-all text-sm">Saisie manuelle : {setup.data.secret}</p>
          {confirm.error && <Notice tone="error">{confirm.error.message}</Notice>}
          <Field label="Code à 6 chiffres" name="code" inputMode="numeric" autoComplete="one-time-code" required />
          <Button type="submit" disabled={confirm.isPending}>
            Activer
          </Button>
        </form>
      )}
    </Card>
  );
}

export function ForgotPassword() {
  const { forgot } = usePasswordReset();

  return (
    <Card className="mx-auto max-w-sm">
      {forgot.isSuccess ? (
        <Notice tone="success">Si un compte existe pour cette adresse, un lien vient de lui être envoyé.</Notice>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            forgot.mutate(text(event.currentTarget, 'email'));
          }}
        >
          {forgot.error && <Notice tone="error">{forgot.error.message}</Notice>}
          <Field label="Adresse e-mail" name="email" type="email" required />
          <Button type="submit" disabled={forgot.isPending}>
            Envoyer le lien
          </Button>
        </form>
      )}
    </Card>
  );
}

export function ResetPassword() {
  const params = useSearchParams();
  const { reset } = usePasswordReset();

  return (
    <Card className="mx-auto max-w-sm">
      {reset.isSuccess ? (
        <Notice tone="success">
          Mot de passe enregistré.{' '}
          <Link className="underline" href="/connexion">
            Se connecter
          </Link>
        </Notice>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            reset.mutate({
              password: text(event.currentTarget, 'password'),
              email: params.get('email') ?? '',
              token: params.get('token') ?? '',
            });
          }}
        >
          {reset.error && <Notice tone="error">{reset.error.message}</Notice>}
          <Field
            label="Nouveau mot de passe"
            name="password"
            type="password"
            minLength={12}
            hint="12 caractères minimum."
            required
          />
          <Button type="submit" disabled={reset.isPending}>
            Enregistrer
          </Button>
        </form>
      )}
    </Card>
  );
}
