import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getUserProfile, getSavedCount } from "@/lib/db/queries";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [savedCount, profile] = await Promise.all([
    getSavedCount(session.user.id),
    getUserProfile(session.user.id),
  ]);

  const user = {
    id: session.user.id,
    name: profile?.name ?? session.user.name,
    email: profile?.email ?? session.user.email,
  };

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar savedCount={savedCount} />
      <div className="min-h-screen lg:ps-[76px]">
        <Topbar user={user} savedCount={savedCount} />
        <main className="mx-auto w-full max-w-[1460px] px-4 pb-20 pt-6 sm:px-6 lg:px-8 lg:pt-8">
          {children}
        </main>
      </div>
    </div>
  );
}
