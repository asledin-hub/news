import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { AuthPanel } from "@/components/auth/auth-panel";

export async function generateMetadata(): Promise<Metadata> {
  const dict = getDictionary(await getLocale());
  return { title: dict.auth.signIn };
}

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.id) redirect("/dashboard");

  return <AuthPanel />;
}
