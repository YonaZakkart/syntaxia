'use client';

import { useLocale } from '@/components/i18n/locale-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { z } from 'zod';
import { AuthCard } from './auth-card';
import { useAuth } from './auth-provider';

function makeRegisterSchema(t: typeof import('@/messages/en').en.auth) {
  return z
    .object({
      name: z.string().trim().max(80, t.nameTooLong).optional(),
      email: z.string().trim().email(t.invalidEmail),
      password: z.string().min(6, t.passwordMin),
      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t.passwordsMismatch,
      path: ['confirmPassword'],
    });
}

type FieldErrors = {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export function RegisterForm() {
  const { register, status } = useAuth();
  const { messages } = useLocale();
  const t = messages.auth;
  const registerSchema = makeRegisterSchema(t);
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status === 'authenticated') router.replace('/challenges');
  }, [status, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const parsed = registerSchema.safeParse({
      name,
      email,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      setErrors({
        name: fieldErrors.name?.[0],
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
        confirmPassword: fieldErrors.confirmPassword?.[0],
      });
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      await register({
        name: parsed.data.name || undefined,
        email: parsed.data.email,
        password: parsed.data.password,
      });
      router.replace('/challenges');
    } catch (error) {
      setServerError(error instanceof Error ? error.message : t.unableCreate);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      description={t.registerDescription}
      footer={
        <>
          {t.registerFooterHave}{' '}
          <Link
            className="font-medium text-brand transition hover:text-emerald-300"
            href="/login"
          >
            {t.loginSubmit}
          </Link>
        </>
      }
      title={t.registerTitle}
    >
      <form className="space-y-5" noValidate onSubmit={handleSubmit}>
        {serverError ? (
          <div
            className="rounded-lg border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-sm text-rose-200"
            role="alert"
          >
            {serverError}
          </div>
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="name">
            {t.name} <span className="text-slate-500">{t.optional}</span>
          </Label>
          <Input
            aria-describedby={errors.name ? 'name-error' : undefined}
            aria-invalid={Boolean(errors.name)}
            autoComplete="name"
            disabled={submitting}
            id="name"
            onChange={(event) => setName(event.target.value)}
            placeholder="Ada Lovelace"
            value={name}
          />
          {errors.name ? (
            <p className="text-xs text-rose-300" id="name-error">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">{t.email}</Label>
          <Input
            aria-describedby={errors.email ? 'email-error' : undefined}
            aria-invalid={Boolean(errors.email)}
            autoComplete="email"
            disabled={submitting}
            id="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            type="email"
            value={email}
          />
          {errors.email ? (
            <p className="text-xs text-rose-300" id="email-error">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">{t.password}</Label>
          <Input
            aria-describedby={errors.password ? 'password-error' : undefined}
            aria-invalid={Boolean(errors.password)}
            autoComplete="new-password"
            disabled={submitting}
            id="password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder={t.passwordPlaceholder}
            type="password"
            value={password}
          />
          {errors.password ? (
            <p className="text-xs text-rose-300" id="password-error">
              {errors.password}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirm-password">{t.confirmPassword}</Label>
          <Input
            aria-describedby={
              errors.confirmPassword ? 'confirm-password-error' : undefined
            }
            aria-invalid={Boolean(errors.confirmPassword)}
            autoComplete="new-password"
            disabled={submitting}
            id="confirm-password"
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder={t.confirmPlaceholder}
            type="password"
            value={confirmPassword}
          />
          {errors.confirmPassword ? (
            <p className="text-xs text-rose-300" id="confirm-password-error">
              {errors.confirmPassword}
            </p>
          ) : null}
        </div>

        <Button className="h-11 w-full" disabled={submitting} type="submit">
          {submitting ? t.registerSubmitting : t.registerSubmit}
        </Button>
      </form>
    </AuthCard>
  );
}
