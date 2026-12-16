"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { ensureDbReady } from "@/lib/db/bootstrap";
import { users } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { fieldErrorsFrom, type ActionState } from "@/lib/action-state";
import { createSchemas } from "@/lib/validation";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export async function updateProfile(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await ensureDbReady();
  const user = await requireUser();
  const dict = getDictionary(await getLocale());
  const { profileSchema } = createSchemas(dict.form);

  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: dict.form.reviewFields,
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  if (parsed.data.email !== user.email) {
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, parsed.data.email))
      .limit(1);

    if (existing && existing.id !== user.id) {
      return {
        status: "error",
        message: dict.form.emailTaken,
        fieldErrors: { email: [dict.form.emailRegistered] },
      };
    }
  }

  await db
    .update(users)
    .set({ name: parsed.data.name, email: parsed.data.email })
    .where(eq(users.id, user.id));

  revalidatePath("/", "layout");

  return {
    status: "success",
    message: dict.form.profileUpdated,
  };
}

export async function updatePassword(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await ensureDbReady();
  const user = await requireUser();
  const dict = getDictionary(await getLocale());
  const { passwordSchema } = createSchemas(dict.form);

  const parsed = passwordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: dict.form.reviewFields,
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const [record] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);

  if (!record || !verifyPassword(parsed.data.currentPassword, record.passwordHash)) {
    return {
      status: "error",
      message: dict.form.currentPasswordIncorrect,
      fieldErrors: { currentPassword: [dict.form.incorrectPassword] },
    };
  }

  await db
    .update(users)
    .set({ passwordHash: hashPassword(parsed.data.newPassword) })
    .where(eq(users.id, user.id));

  return { status: "success", message: dict.form.passwordUpdated };
}
