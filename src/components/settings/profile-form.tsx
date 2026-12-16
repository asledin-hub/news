"use client";

import { useState } from "react";
import { KeyRound, Mail, Save, User } from "lucide-react";
import { useDemo } from "@/lib/demo-store";
import { useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { Field, FormAlert, inputStyles } from "@/components/ui/field";
import { cn } from "@/lib/utils";

export function ProfileForm({ user }: { user: { name?: string | null; email?: string | null } }) {
  const { dict } = useLocale();
  const { updateProfile, resetDemo } = useDemo();
  const [name, setName] = useState(user.name ?? "");
  const [email, setEmail] = useState(user.email ?? "");
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/10"><User className="size-4" /></span>
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink">{dict.settings.profile}</h3>
            <p className="text-[11px] text-muted">{dict.settings.profileSub}</p>
          </div>
        </div>

        <form className="mt-5 space-y-4" onSubmit={(e) => { e.preventDefault(); updateProfile({ name, email }); setMessage("Profile saved in this browser."); }}>
          {message ? <FormAlert tone="success">{message}</FormAlert> : null}
          <Field label={dict.settings.fullName} htmlFor="profile-name">
            <div className="relative">
              <User className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required minLength={2} maxLength={60} className={cn(inputStyles, "h-11 ps-10")} />
            </div>
          </Field>
          <Field label={dict.settings.email} htmlFor="profile-email">
            <div className="relative">
              <Mail className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input id="profile-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required className={cn(inputStyles, "h-11 ps-10")} />
            </div>
          </Field>
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={() => { resetDemo(); setMessage("Demo reset to defaults."); }}>Reset demo</Button>
            <Button type="submit"><Save className="size-4" />{dict.settings.saveProfile}</Button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/15"><KeyRound className="size-4" /></span>
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink">{dict.settings.password}</h3>
            <p className="text-[11px] text-muted">{dict.settings.passwordSub}</p>
          </div>
        </div>
        <div className="mt-5 rounded-xl border border-line bg-elevated/60 p-4 text-[12px] leading-relaxed text-muted">
          Passwords are not used in this demo. Your experience is stored locally in your browser so you can try the product without creating an account.
        </div>
      </section>
    </div>
  );
}