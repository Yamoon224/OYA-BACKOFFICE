'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { Button, Card, Failure, Field, Notice } from '@/components/ui';
import { AuthLayout } from './AuthLayout';
import { ApiError } from '@/lib/api/client';
import { useLogin, usePasswordReset, useTwoFactor, useUser } from './hooks';
import { fill, t } from '@/lib/i18n';

const text = (form: HTMLFormElement, name: string) => String(new FormData(form).get(name) ?? '');

export function Login() {
  const router = useRouter();
  const login = useLogin();
  const needsCode =
    login.error instanceof ApiError && ['two_factor_required', 'invalid_two_factor_code'].includes(login.error.code);
  const [codeStep, setCodeStep] = useState(false);
  if (needsCode && !codeStep) setCodeStep(true);

  return (
    <AuthLayout title={t.auth.login}>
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
        <Field label={t.fields.email} name="email" type="email" autoComplete="username" required />
        <div className="relative">
          <Field label={t.fields.password} name="password" type="password" autoComplete="current-password" required />
          <Link className="absolute top-0 right-0 text-sm text-accent underline" href="/mot-de-passe-oublie">
            {t.session.forgot}
          </Link>
        </div>
        {codeStep && (
          <Field
            label={t.session.code}
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            hint={t.session.backupHint}
            required
            autoFocus
          />
        )}
        <Button type="submit" className="w-full" disabled={login.isPending}>
          {t.session.signIn}
        </Button>
      </form>
    </AuthLayout>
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
        <h1 className="text-xl font-bold">{t.session.backupTitle}</h1>
        <p>{t.session.keepSafe}</p>
        <ul className="grid grid-cols-2 gap-1 font-mono">
          {confirm.data.recovery_codes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ul>
        <Link className="underline" href="/">
          {t.session.continue}
        </Link>
      </Card>
    );
  }

  if (user.data?.two_factor_enabled) {
    return <Notice tone="success">{t.session.twoFactorActive}</Notice>;
  }

  return (
    <Card className="mx-auto max-w-md space-y-3">
      <h1 className="text-xl font-bold">{t.session.twoFactorTitle}</h1>
      <p>{t.session.twoFactorIntro}</p>
      {setup.error && <Failure error={setup.error} />}
      {!setup.data ? (
        <Button onClick={() => setup.mutate()} disabled={setup.isPending}>
          {t.session.start}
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
          {qr && <img src={qr} alt={t.session.qr} className="mx-auto size-48" />}
          <p className="break-all text-sm">{fill(t.session.manual, { secret: setup.data.secret })}</p>
          {confirm.error && <Notice tone="error">{confirm.error.message}</Notice>}
          <Field label={t.session.sixDigits} name="code" inputMode="numeric" autoComplete="one-time-code" required />
          <Button type="submit" disabled={confirm.isPending}>
            {t.session.activate}
          </Button>
        </form>
      )}
    </Card>
  );
}

const back = (
  <Link className="mt-4 block text-center text-sm text-accent underline" href="/">
    {t.auth.back}
  </Link>
);

export function ForgotPassword() {
  const { forgot } = usePasswordReset();

  return (
    <AuthLayout title={t.session.forgot}>
      {forgot.isSuccess ? (
        <Notice tone="success">{t.session.resetSent}</Notice>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            forgot.mutate(text(event.currentTarget, 'email'));
          }}
        >
          {forgot.error && <Notice tone="error">{forgot.error.message}</Notice>}
          <Field label={t.fields.email} name="email" type="email" required />
          <Button type="submit" disabled={forgot.isPending}>
            {t.session.sendLink}
          </Button>
        </form>
      )}
      {back}
    </AuthLayout>
  );
}

export function ResetPassword() {
  const params = useSearchParams();
  const { reset } = usePasswordReset();

  return (
    <AuthLayout title={t.auth.reset}>
      {reset.isSuccess ? (
        <Notice tone="success">
          {t.session.passwordSaved}{' '}
          <Link className="underline" href="/">
            {t.session.signIn}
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
            label={t.session.newPassword}
            name="password"
            type="password"
            minLength={12}
            hint={t.session.passwordHint}
            required
          />
          <Button type="submit" disabled={reset.isPending}>
            {t.common.save}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
