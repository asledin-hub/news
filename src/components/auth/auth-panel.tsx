"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, Lock, Mail, Newspaper, User } from "lucide-react";
import { registerAction } from "@/actions/auth";
import { initialActionState } from "@/lib/action-state";
import { useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { Field, FormAlert, inputStyles } from "@/components/ui/field";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup";

const DEMO = { email: "demo@newsdesk.app", password: "demo1234" };

export function AuthPanel() {
  const router = useRouter();
  const { dict } = useLocale();
  const [mode, setMode] = useState<Mode>("signin");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [showPassword, setShowPassword] = useState(false);

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setFieldErrors({});
    setShowPassword(false);
  }

  async function authenticate(email: string, password: string) {
    const result = await signIn("credentials", { email, password, redirect: false });
    if (!result || result.error) {
      setError(dict.auth.invalidCredentials);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    setError(null);
    setFieldErrors({});

    if (mode === "signup") {
      const confirm = String(formData.get("confirmPassword") ?? "");
      if (password !== confirm) {
        setFieldErrors({ confirmPassword: [dict.auth.passwordsNoMatch] });
        return;
      }
    }

    startTransition(async () => {
      try {
        if (mode === "signup") {
          const result = await registerAction(initialActionState, formData);
          if (result.status === "error") {
            setError(result.message ?? dict.auth.genericError);
            setFieldErrors(result.fieldErrors ?? {});
            return;
          }
        }
        await authenticate(email, password);
      } catch {
        setError(dict.auth.genericError);
      }
    });
  }

  function openDemo() {
    setError(null);
    setFieldErrors({});
    startTransition(async () => {
      try {
        await authenticate(DEMO.email, DEMO.password);
      } catch {
        setError(dict.auth.demoUnavailable);
      }
    });
  }

  return (
    <div className="rounded-3xl border border-line bg-surface p-6 shadow-card sm:p-8">
      <div className="mb-7 flex items-center gap-2.5 lg:hidden">
        <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-600/20">
          <Newspaper className="size-5" />
        </span>
        <div>
          <p className="text-sm font-semibold tracking-tight text-ink">{dict.brand}</p>
          <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted">
            {dict.brandTagline}
          </p>
        </div>
      </div>

      <div className="mb-6">
        <h1 className="font-serif text-[26px] font-semibold leading-tight tracking-tight text-ink">
          {mode === "signin" ? dict.auth.welcomeBack : dict.auth.createDesk}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          {mode === "signin" ? dict.auth.signInSubtitle : dict.auth.signUpSubtitle}
        </p>
      </div>

      <div className="mb-6 flex rounded-xl border border-line bg-elevated/80 p-1">
        {(
          [
            { value: "signin", label: dict.auth.signIn },
            { value: "signup", label: dict.auth.createAccount },
          ] as const
        ).map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => switchMode(tab.value)}
            aria-pressed={mode === tab.value}
            className={cn(
              "h-8 flex-1 rounded-lg text-xs font-semibold transition",
              mode === tab.value
                ? "bg-surface text-ink shadow-sm"
                : "text-muted hover:text-ink-soft",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error ? (
        <div className="mb-5">
          <FormAlert tone="error">{error}</FormAlert>
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="space-y-4">
        {mode === "signup" ? (
          <Field label={dict.auth.fullName} htmlFor="name" error={fieldErrors.name}>
            <div className="relative">
              <User className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                minLength={2}
                maxLength={60}
                placeholder="Ada Lovelace"
                className={cn(inputStyles, "h-11 ps-10")}
              />
            </div>
          </Field>
        ) : null}

        <Field label={dict.auth.email} htmlFor="email" error={fieldErrors.email}>
          <div className="relative">
            <Mail className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@newsroom.app"
              className={cn(inputStyles, "h-11 ps-10")}
            />
          </div>
        </Field>

        <Field
          label={dict.auth.password}
          htmlFor="password"
          hint={mode === "signup" ? dict.auth.passwordHint : undefined}
          error={fieldErrors.password}
        >
          <div className="relative">
            <Lock className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              required
              minLength={mode === "signup" ? 8 : 1}
              placeholder="••••••••"
              className={cn(inputStyles, "h-11 ps-10 pe-11")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? dict.auth.hidePassword : dict.auth.showPassword}
              className="absolute end-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition hover:bg-elevated hover:text-ink"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>

        {mode === "signup" ? (
          <Field
            label={dict.auth.confirmPassword}
            htmlFor="confirmPassword"
            error={fieldErrors.confirmPassword}
          >
            <div className="relative">
              <Lock className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="••••••••"
                className={cn(inputStyles, "h-11 ps-10")}
              />
            </div>
          </Field>
        ) : null}

        <Button type="submit" size="lg" disabled={pending} className="w-full">
          {pending ? (
            <span className="flex items-center gap-2">
              <span className="size-3.5 animate-spin rounded-full border-2 border-white/35 border-t-white" />
              {mode === "signin" ? dict.auth.signingIn : dict.auth.creatingAccount}
            </span>
          ) : (
            <span>{mode === "signin" ? dict.auth.signInAction : dict.auth.createAction}</span>
          )}
        </Button>
      </form>

      {mode === "signin" ? (
        <div className="mt-5 rounded-2xl border border-dashed border-line-strong bg-elevated/60 p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold text-ink-soft">{dict.auth.demoTitle}</p>
              <p className="mt-0.5 text-[10px] text-muted">
                {DEMO.email} · {DEMO.password}
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={openDemo} disabled={pending}>
              {dict.auth.openDemo}
            </Button>
          </div>
        </div>
      ) : null}

      <p className="mt-6 text-center text-[10px] leading-relaxed text-muted">{dict.auth.legal}</p>
    </div>
  );
}
