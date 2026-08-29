import Link from "next/link";
import { auth } from "@/auth";
import LogoutButton from "@/components/LogoutButton";

const features = [
  {
    title: "Email & password",
    description:
      "Sign up with a name, email, and password. Passwords are hashed with bcrypt before they ever touch the database.",
  },
  {
    title: "Google SSO",
    description:
      "Skip the form entirely and sign in with your Google account through OAuth.",
  },
  {
    title: "Session protected",
    description:
      "The dashboard checks your session on the server before rendering anything — no flash of protected content.",
  },
  {
    title: "SQLite backed",
    description:
      "User accounts live in a local SQLite database, no external services required to run this locally.",
  },
];

export default async function Home() {
  const session = await auth();

  return (
    <div className="flex-1 bg-black text-neutral-100">
      <div className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
        <span className="inline-block rounded-full border border-orange-500/40 bg-orange-500/10 px-3 py-1 text-xs font-medium tracking-wide text-orange-400 uppercase">
          Simple Login App
        </span>

        <h1 className="mt-5 text-4xl sm:text-5xl font-semibold tracking-tight text-white">
          Auth done <span className="text-orange-500">simply</span>.
        </h1>

        <p className="mt-4 max-w-xl text-neutral-400">
          A small Next.js demo showing email/password signup, Google SSO,
          hashed passwords, and server-side session checks — nothing more
          than what a real app actually needs.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          {session?.user ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-md bg-orange-500 px-5 py-2.5 text-sm font-medium text-black hover:bg-orange-400 transition-colors"
              >
                Go to dashboard
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md bg-orange-500 px-5 py-2.5 text-sm font-medium text-black hover:bg-orange-400 transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-md border border-neutral-700 px-5 py-2.5 text-sm font-medium text-white hover:border-orange-500/60 transition-colors"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {session?.user && (
          <p className="mt-4 text-sm text-neutral-500">
            Signed in as{" "}
            <span className="text-neutral-300">{session.user.email}</span>
          </p>
        )}

        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-lg border border-neutral-800 bg-neutral-950 p-5"
            >
              <div className="mb-2 h-1.5 w-8 rounded-full bg-orange-500" />
              <h3 className="text-sm font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-1.5 text-sm text-neutral-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-16 text-xs text-neutral-600">
          Built with Next.js, NextAuth, and SQLite.
        </p>
      </div>
    </div>
  );
}
