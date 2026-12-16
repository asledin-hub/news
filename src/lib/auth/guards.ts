import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/auth";
import { ensureDbReady } from "@/lib/db/bootstrap";
import { getUserProfile } from "@/lib/db/queries";

export const getCurrentUser = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return null;
  await ensureDbReady();
  return getUserProfile(session.user.id);
});

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}
