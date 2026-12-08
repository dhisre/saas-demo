"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Wordmark } from "@/components/wordmark";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/playground", label: "AI playground" },
  { href: "/usage", label: "Usage" },
  { href: "/billing", label: "Billing" },
  { href: "/settings", label: "Settings" },
];

export function Sidebar({ userName, userEmail }: { userName: string; userEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <aside className="flex shrink-0 flex-col gap-4 border-b border-border bg-card p-4 md:w-60 md:border-r md:border-b-0">
      <Wordmark href="/dashboard" />
      <nav aria-label="Dashboard" className="flex flex-wrap gap-1 md:flex-col">
        {links.map((l) => {
          const active = pathname === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={cn("rounded-md px-3 py-2 text-sm hover:bg-muted", active && "bg-muted font-medium")}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-border pt-4 text-sm">
        <p className="truncate font-medium">{userName}</p>
        <p className="truncate text-muted-foreground">{userEmail}</p>
        <button onClick={signOut} className="mt-2 text-muted-foreground underline hover:text-foreground">
          Sign out
        </button>
      </div>
    </aside>
  );
}
