"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { Button, Input, Label } from "@/components/ui";
import { useSearchParams } from "next/navigation";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function LoginForm() {
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const callbackUrl = params.get("callbackUrl") || "/post-login";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email: fd.get("email"),
      password: fd.get("password"),
      redirect: false,
    });
    if (res?.error) {
      setError("Invalid email or password");
      setPending(false);
      return;
    }
    window.location.href = callbackUrl;
  }

  async function onGoogle() {
    setPending(true);
    setError("");
    await signIn("google", { callbackUrl });
  }

  return (
    <div className="mt-8 max-w-sm space-y-4">
      <Button
        type="button"
        variant="secondary"
        className="w-full"
        disabled={pending}
        onClick={onGoogle}
      >
        <GoogleIcon />
        Continue with Google
      </Button>

      <div className="flex items-center gap-3 text-xs text-muted">
        <div className="h-px flex-1 bg-black/10" />
        <span>or use email</span>
        <div className="h-px flex-1 bg-black/10" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label>Email</Label>
          <Input name="email" type="email" required />
        </div>
        <div>
          <Label>Password</Label>
          <Input name="password" type="password" required />
        </div>
        {error && <p className="text-sm text-coral">{error}</p>}
        <Button className="w-full" disabled={pending}>
          {pending ? "Signing in…" : "Continue"}
        </Button>
        <p className="text-sm text-muted">
          New here? <a className="font-semibold text-ink" href="/register">Create a candidate account</a>
          {" · "}
          <a className="font-semibold text-ink" href="/register/company">Hire with AutoRecruit</a>
        </p>
      </form>
    </div>
  );
}
