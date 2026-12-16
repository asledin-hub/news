"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { ensureDbReady } from "@/lib/db/bootstrap";
import { savedArticles } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/guards";

export type ToggleSaveResult =
  | { ok: true; saved: boolean }
  | { ok: false; error: string };

export async function toggleSavedArticle(articleId: string): Promise<ToggleSaveResult> {
  await ensureDbReady();
  const user = await requireUser();

  if (!articleId) {
    return { ok: false, error: "This story could not be found." };
  }

  const [existing] = await db
    .select({ id: savedArticles.id })
    .from(savedArticles)
    .where(
      and(eq(savedArticles.userId, user.id), eq(savedArticles.articleId, articleId)),
    )
    .limit(1);

  if (existing) {
    await db.delete(savedArticles).where(eq(savedArticles.id, existing.id));
  } else {
    await db.insert(savedArticles).values({
      id: randomUUID(),
      userId: user.id,
      articleId,
    });
  }

  revalidatePath("/", "layout");

  return { ok: true, saved: !existing };
}
