"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

function SamlCompleteInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [signInFailed, setSignInFailed] = useState(false);

  useEffect(() => {
    if (!token) return;

    signIn("saml", { token, redirect: false }).then((result) => {
      if (result?.error) {
        setSignInFailed(true);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    });
  }, [token, router]);

  const error = !token || signInFailed;

  if (error) {
    return (
      <div className="flex flex-1 items-center justify-center bg-black p-6">
        <div className="text-center">
          <p className="text-white font-medium mb-2">Sign in failed</p>
          <p className="text-sm text-neutral-400 mb-4">
            The SAML sign-in link was invalid or expired.
          </p>
          <a href="/login" className="text-sm text-orange-500 hover:text-orange-400 underline">
            Back to login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-black p-6">
      <p className="text-sm text-neutral-400">Signing you in via Okta...</p>
    </div>
  );
}

export default function SamlCompletePage() {
  return (
    <Suspense fallback={null}>
      <SamlCompleteInner />
    </Suspense>
  );
}
