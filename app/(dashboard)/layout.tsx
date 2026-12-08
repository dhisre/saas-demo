import { redirect } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { getSession } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Server-side check. proxy.ts only redirects early based on the cookie.
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <Sidebar userName={session.user.name} userEmail={session.user.email} />
      <main className="flex-1 p-6 md:p-10">
        <div className="mx-auto max-w-3xl">{children}</div>
      </main>
    </div>
  );
}
