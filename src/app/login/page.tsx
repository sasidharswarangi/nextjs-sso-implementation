"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const justSignedUp = searchParams.get("signup") === "success";
  const samlError = searchParams.get("error") === "saml";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [samlLoading, setSamlLoading] = useState(false);

  function handleGoogleSignIn() {
    setGoogleLoading(true);
    signIn("google", { callbackUrl: "/dashboard" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid email or password.");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold mb-6">Log in</h1>

        {justSignedUp && (
          <p className="mb-4 rounded-md bg-green-600/10 text-green-700 dark:text-green-400 text-sm px-3 py-2">
            Account created. You can log in now.
          </p>
        )}

        {samlError && (
          <p className="mb-4 rounded-md bg-red-600/10 text-red-600 dark:text-red-400 text-sm px-3 py-2">
            SAML sign-in failed. Please try again.
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-md border border-black/10 dark:border-white/20 bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-md border border-black/10 dark:border-white/20 bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-md bg-foreground text-background px-4 py-2 text-sm font-medium disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs text-black/40 dark:text-white/40">
          <div className="h-px flex-1 bg-black/10 dark:bg-white/20" />
          OR
          <div className="h-px flex-1 bg-black/10 dark:bg-white/20" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading}
          aria-label="Continue with Google"
          className="flex w-full items-center justify-center gap-3 rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm cursor-pointer select-none transition-all hover:bg-neutral-50 hover:shadow active:bg-neutral-100 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="shrink-0">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.28 1.48-1.13 2.73-2.4 3.58v2.98h3.89c2.28-2.1 3.53-5.2 3.53-8.8z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.89-2.98c-1.08.72-2.45 1.16-4.04 1.16-3.11 0-5.75-2.1-6.69-4.92H1.29v3.07C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.31 14.35A7.2 7.2 0 0 1 4.91 12c0-.81.14-1.6.4-2.35V6.58H1.29A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.29 5.42l4.02-3.07z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.76 0 3.35.61 4.6 1.8l3.45-3.45C17.94 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.58l4.02 3.07C6.25 6.85 8.89 4.75 12 4.75z"
            />
          </svg>
          {googleLoading ? "Redirecting..." : "Continue with Google"}
        </button>

        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- this is a route handler that starts a redirect-based SAML flow, not an app page */}
        <a
          href="/api/auth/saml/login"
          aria-label="Continue with SAML SSO"
          aria-disabled={samlLoading}
          onClick={(e) => {
            if (samlLoading) {
              e.preventDefault();
              return;
            }
            setSamlLoading(true);
          }}
          className="mt-3 flex w-full items-center justify-center gap-3 rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm cursor-pointer select-none transition-all hover:bg-neutral-50 hover:shadow active:bg-neutral-100 active:shadow-none aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="shrink-0">
            <circle cx="12" cy="12" r="10" fill="#00297A" />
            <circle cx="12" cy="12" r="4.5" fill="#ffffff" />
          </svg>
          {samlLoading ? "Redirecting..." : "Continue with SAML SSO"}
        </a>

        <p className="mt-6 text-sm text-black/60 dark:text-white/60">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-medium underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
