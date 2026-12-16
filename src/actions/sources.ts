"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { ensureDbReady } from "@/lib/db/bootstrap";
import { sources } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { fieldErrorsFrom, type ActionState } from "@/lib/action-state";
import { createSchemas } from "@/lib/validation";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { syncAllSources, syncSourceById, type SyncSummary } from "@/lib/sync";

function revalidateFeed() {
  revalidatePath("/", "layout");
}

export async function createSource(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await ensureDbReady();
  await requireUser();
  const dict = getDictionary(await getLocale());
  const { sourceSchema } = createSchemas(dict.form);

  const parsed = sourceSchema.safeParse({
    name: formData.get("name"),
    feedUrl: formData.get("feedUrl"),
    siteUrl: formData.get("siteUrl") || undefined,
    category: formData.get("category"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: dict.form.reviewFields,
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const feedUrl = new URL(parsed.data.feedUrl).toString();

  const [existing] = await db
    .select({ id: sources.id })
    .from(sources)
    .where(eq(sources.feedUrl, feedUrl))
    .limit(1);

  if (existing) {
    return {
      status: "error",
      message: dict.form.feedExists,
      fieldErrors: { feedUrl: [dict.form.feedExistsField] },
    };
  }

  await db.insert(sources).values({
    id: randomUUID(),
    name: parsed.data.name,
    feedUrl,
    siteUrl: parsed.data.siteUrl ? new URL(parsed.data.siteUrl).toString() : null,
    category: parsed.data.category,
  });

  revalidateFeed();

  return {
    status: "success",
    message: dict.form.sourceAdded,
  };
}

export async function setSourceEnabled(sourceId: string, enabled: boolean) {
  await ensureDbReady();
  await requireUser();

  await db.update(sources).set({ enabled }).where(eq(sources.id, sourceId));
  revalidateFeed();

  return { ok: true as const };
}

export async function deleteSource(sourceId: string) {
  await ensureDbReady();
  await requireUser();

  await db.delete(sources).where(eq(sources.id, sourceId));
  revalidateFeed();

  return { ok: true as const };
}

export async function refreshAllSources(): Promise<SyncSummary> {
  await ensureDbReady();
  await requireUser();

  const summary = await syncAllSources();
  revalidateFeed();

  return summary;
}

export async function refreshSource(sourceId: string): Promise<SyncSummary> {
  await ensureDbReady();
  await requireUser();

  const summary = await syncSourceById(sourceId);
  revalidateFeed();

  return summary;
}
