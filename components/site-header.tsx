import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";
import { getSession } from "@/lib/auth";

export async function SiteHeader() {
  const session = await getSession();
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Wordmark />
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/pricing" className="rounded-md px-3 py-2 hover:bg-muted">
            Pricing
          </Link>
          {session ? (
            <Button asChild size="sm">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <>
              <Link href="/login" className="rounded-md px-3 py-2 hover:bg-muted">
                Sign in
              </Link>
              <Button asChild size="sm">
                <Link href="/signup">Create account</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
