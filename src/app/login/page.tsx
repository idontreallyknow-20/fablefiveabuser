"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { asset, safeNext } from "@/lib/host";
import { supabaseBrowser } from "@/lib/supabase/client";
import { AtmosphereCanvas } from "@/components/atmosphere/AtmosphereCanvas";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { api } from "@/lib/api";

type Mode = "signin" | "signup" | "reset";

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>("signin");
  const [signupsOpen, setSignupsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api("/api/auth/signup")
      .then((r) => r.json())
      .then((d) => setSignupsOpen(Boolean(d.open)))
      .catch(() => {});
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    const supabase = supabaseBrowser();
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw new Error(error.message);
        router.replace(safeNext(params.get("next")));
        router.refresh();
      } else if (mode === "signup") {
        const res = await api("/api/auth/signup", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email, password, displayName }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Could not create the account");
        if (data.needsConfirmation) {
          setNotice("Account created. Check your email to confirm, then sign in.");
          setMode("signin");
        } else {
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) throw new Error(error.message);
          router.replace("/today");
          router.refresh();
        }
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}${asset("/reset-password")}`,
        });
        if (error) throw new Error(error.message);
        setNotice("If that address has an account, a reset link is on its way.");
        setMode("signin");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setError(/fetch|network/i.test(message) ? "Orbit's database is off or can't be reached. The preview still works." : message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-dvh items-center justify-center p-6">
      <AtmosphereCanvas />
      <div className="rise w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="display text-4xl font-light tracking-tight text-ink">Orbit</h1>
          <p className="mt-2 text-sm text-ink-faint">A quiet place for the day</p>
          <Link
            href="/preview"
            className="mt-3 inline-block rounded-xl border border-line bg-bg1/60 px-3.5 py-1.5 text-[13px] text-ink-dim transition-colors duration-[var(--dur-base)] hover:border-line-strong hover:text-ink"
          >
            Look around first
          </Link>
        </div>

        <form onSubmit={submit} className="surface flex flex-col gap-4 p-6">
          {mode === "signup" && (
            <Field
              label="Display name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              autoComplete="name"
            />
          )}
          <Field
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          {mode !== "reset" && (
            <Field
              label="Password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
            />
          )}

          {error && <p className="text-[13px] text-danger">{error}</p>}
          {notice && <p className="text-[13px] text-ok">{notice}</p>}

          <Button variant="primary" size="lg" type="submit" loading={loading} className="mt-1 w-full">
            {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
          </Button>

          <div className="flex items-center justify-between text-[13px]">
            {mode === "signin" ? (
              <>
                <button
                  type="button"
                  className="text-ink-faint transition-colors hover:text-ink-dim"
                  onClick={() => setMode("reset")}
                >
                  Forgot password
                </button>
                {signupsOpen && (
                  <button
                    type="button"
                    className="text-accent transition-colors hover:opacity-80"
                    onClick={() => setMode("signup")}
                  >
                    Create account
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                className="text-ink-faint transition-colors hover:text-ink-dim"
                onClick={() => setMode("signin")}
              >
                Back to sign in
              </button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginInner />
    </Suspense>
  );
}
