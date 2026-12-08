"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export type AuthMode = "login" | "signup" | "forgot" | "reset";

const copy: Record<AuthMode, { submit: string; busy: string }> = {
  login: { submit: "Sign in", busy: "Signing in..." },
  signup: { submit: "Create account", busy: "Creating account..." },
  forgot: { submit: "Send reset link", busy: "Sending..." },
  reset: { submit: "Set new password", busy: "Saving..." },
};

/** Only allow same-site relative paths as a redirect target. */
function safeNext(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

export function AuthForm({ mode, googleEnabled = false }: { mode: AuthMode; googleEnabled?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const token = params.get("token");

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "");

    try {
      if (mode === "login") {
        const { error } = await authClient.signIn.email({ email, password });
        if (error) throw new Error(error.message ?? "Sign in failed");
        router.push(next);
        router.refresh();
      } else if (mode === "signup") {
        const { error } = await authClient.signUp.email({ name, email, password });
        if (error) throw new Error(error.message ?? "Sign up failed");
        router.push(next);
        router.refresh();
      } else if (mode === "forgot") {
        const { error } = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
        if (error) throw new Error(error.message ?? "Request failed");
        setNotice("If that email has an account, a reset link is on its way.");
      } else {
        if (!token) throw new Error("This reset link is not valid. Ask for a new one.");
        const { error } = await authClient.resetPassword({ newPassword: password, token });
        if (error) throw new Error(error.message ?? "Reset failed");
        router.push("/login");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function google() {
    await authClient.signIn.social({ provider: "google", callbackURL: next });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {mode === "signup" ? (
        <div className="space-y-1.5">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" autoComplete="name" required />
        </div>
      ) : null}
      {mode !== "reset" ? (
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
      ) : null}
      {mode !== "forgot" ? (
        <div className="space-y-1.5">
          <Label htmlFor="password">{mode === "reset" ? "New password" : "Password"}</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={8}
            maxLength={128}
            required
          />
          {mode !== "login" ? <p className="text-xs text-muted-foreground">At least 8 characters.</p> : null}
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="text-sm">
          {notice}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? copy[mode].busy : copy[mode].submit}
      </Button>

      {googleEnabled && (mode === "login" || mode === "signup") ? (
        <Button type="button" variant="outline" className="w-full" onClick={google}>
          Continue with Google
        </Button>
      ) : null}

      {mode === "login" ? (
        <p className="text-sm text-muted-foreground">
          <Link href="/forgot-password" className="underline">
            Forgot your password?
          </Link>
        </p>
      ) : null}
    </form>
  );
}
