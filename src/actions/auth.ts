"use server";

import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { ensureDbReady } from "@/lib/db/bootstrap";
import { users } from "@/lib/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { createSchemas } from "@/lib/validation";
import { fieldErrorsFrom, type ActionState } from "@/lib/action-state";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export async function registerAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await ensureDbReady();
  const dict = getDictionary(await getLocale());
  const { registerSchema } = createSchemas(dict.form);

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: dict.form.reviewFields,
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, parsed.data.email))
    .limit(1);

  if (existing.length > 0) {
    return {
      status: "error",
      message: dict.form.accountExists,
      fieldErrors: { email: [dict.form.emailRegistered] },
    };
  }

  try {
    await db.insert(users).values({
      id: randomUUID(),
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: hashPassword(parsed.data.password),
    });
  } catch {
    return {
      status: "error",
      message: dict.form.accountCreateFailed,
    };
  }

  return { status: "success", message: dict.form.accountCreated };
}
