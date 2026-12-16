"use client";

import { useActionState } from "react";
import { KeyRound, Mail, Save, User } from "lucide-react";
import { updatePassword, updateProfile } from "@/actions/profile";
import { initialActionState } from "@/lib/action-state";
import { useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { Field, FormAlert, inputStyles } from "@/components/ui/field";
import { cn } from "@/lib/utils";

function Status({ state }: { state: typeof initialActionState }) {
  if (state.status === "idle" || !state.message) return null;
  return (
    <FormAlert tone={state.status === "success" ? "success" : "error"}>{state.message}</FormAlert>
  );
}

export function ProfileForm({
  user,
}: {
  user: { name?: string | null; email?: string | null };
}) {
  const { dict } = useLocale();
  const [profileState, profileAction, profilePending] = useActionState(
    updateProfile,
    initialActionState,
  );
  const [passwordState, passwordAction, passwordPending] = useActionState(
    updatePassword,
    initialActionState,
  );

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/10">
            <User className="size-4" />
          </span>
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink">{dict.settings.profile}</h3>
            <p className="text-[11px] text-muted">{dict.settings.profileSub}</p>
          </div>
        </div>

        <form action={profileAction} className="mt-5 space-y-4">
          <Status state={profileState} />

          <Field
            label={dict.settings.fullName}
            htmlFor="profile-name"
            error={profileState.fieldErrors?.name}
          >
            <div className="relative">
              <User className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                id="profile-name"
                name="name"
                defaultValue={user.name ?? ""}
                autoComplete="name"
                required
                minLength={2}
                maxLength={60}
                className={cn(inputStyles, "h-11 ps-10")}
              />
            </div>
          </Field>

          <Field
            label={dict.settings.email}
            htmlFor="profile-email"
            error={profileState.fieldErrors?.email}
          >
            <div className="relative">
              <Mail className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                id="profile-email"
                name="email"
                type="email"
                defaultValue={user.email ?? ""}
                autoComplete="email"
                required
                className={cn(inputStyles, "h-11 ps-10")}
              />
            </div>
          </Field>

          <div className="flex justify-end pt-1">
            <Button type="submit" disabled={profilePending}>
              <Save className="size-4" />
              {profilePending ? dict.settings.saving : dict.settings.saveProfile}
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/15">
            <KeyRound className="size-4" />
          </span>
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink">{dict.settings.password}</h3>
            <p className="text-[11px] text-muted">{dict.settings.passwordSub}</p>
          </div>
        </div>

        <form action={passwordAction} className="mt-5 space-y-4">
          <Status state={passwordState} />

          <Field
            label={dict.settings.currentPassword}
            htmlFor="current-password"
            error={passwordState.fieldErrors?.currentPassword}
          >
            <input
              id="current-password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              required
              className={cn(inputStyles, "h-11")}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={dict.settings.newPassword}
              htmlFor="new-password"
              hint={dict.settings.passwordHint}
              error={passwordState.fieldErrors?.newPassword}
            >
              <input
                id="new-password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                className={cn(inputStyles, "h-11")}
              />
            </Field>

            <Field
              label={dict.settings.confirmPassword}
              htmlFor="confirm-password"
              error={passwordState.fieldErrors?.confirmPassword}
            >
              <input
                id="confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                className={cn(inputStyles, "h-11")}
              />
            </Field>
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit" variant="secondary" disabled={passwordPending}>
              <KeyRound className="size-4" />
              {passwordPending ? dict.settings.updating : dict.settings.updatePassword}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
