"use client";

import { Button, Input, Label } from "@/components/ui";
import { useState } from "react";
import { signIn } from "next-auth/react";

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

export function RegisterForm({ role }: { role: "CANDIDATE" | "COMPANY_ADMIN" }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpPending, setOtpPending] = useState(false);

  async function onSendOtp() {
    if (!email.includes("@")) {
      setError("Enter a valid email first");
      return;
    }
    setOtpPending(true);
    setError("");
    const res = await fetch("/api/auth/otp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setOtpPending(false);
    if (!res.ok) {
      setError(data.error || "Could not send OTP");
      return;
    }
    setOtpSent(true);
  }

  async function onVerifyOtp() {
    setOtpPending(true);
    setError("");
    const res = await fetch("/api/auth/otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code: otpCode }),
    });
    const data = await res.json();
    setOtpPending(false);
    if (!res.ok) {
      setError(data.error || "Invalid OTP code");
      return;
    }
    setOtpVerified(true);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/register", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not register");
      setPending(false);
      return;
    }
    await signIn("credentials", {
      email: fd.get("email"),
      password: fd.get("password"),
      redirect: false,
    });
    window.location.href = role === "CANDIDATE" ? "/app" : "/hr";
  }

  return (
    <div className="mt-8 space-y-4">
      {role === "CANDIDATE" && (
        <>
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            disabled={pending}
            onClick={() => {
              setPending(true);
              signIn("google", { callbackUrl: "/post-login" });
            }}
          >
            <GoogleIcon />
            Sign up with Google
          </Button>
          <div className="flex items-center gap-3 text-xs text-muted">
            <div className="h-px flex-1 bg-black/10" />
            <span>or register with email</span>
            <div className="h-px flex-1 bg-black/10" />
          </div>
        </>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        {role === "COMPANY_ADMIN" && (
          <div>
            <Label>Company name</Label>
            <Input name="companyName" required />
          </div>
        )}
        <div>
          <Label>Your name</Label>
          <Input name="name" required />
        </div>
        <div>
          <Label>Email</Label>
          <div className="flex gap-2">
            <Input
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setOtpVerified(false);
                setOtpSent(false);
              }}
              required
            />
            {!otpVerified && (
              <Button
                type="button"
                variant="secondary"
                className="shrink-0 !px-4 text-xs"
                disabled={otpPending || !email}
                onClick={onSendOtp}
              >
                {otpPending ? "Sending…" : otpSent ? "Resend" : "Send OTP"}
              </Button>
            )}
          </div>
          {otpVerified && (
            <p className="mt-1.5 inline-block rounded-full bg-lime px-2.5 py-0.5 text-xs font-bold text-ink">
              Email verified
            </p>
          )}
        </div>
        {otpSent && !otpVerified && (
          <div>
            <Label>6-digit verification code</Label>
            <div className="flex gap-2">
              <Input
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
                maxLength={6}
              />
              <Button
                type="button"
                variant="lime"
                className="shrink-0 !px-4 text-xs"
                disabled={otpPending || otpCode.length !== 6}
                onClick={onVerifyOtp}
              >
                Verify
              </Button>
            </div>
          </div>
        )}
        <div>
          <Label>Password</Label>
          <Input name="password" type="password" minLength={8} required />
        </div>
        <input type="hidden" name="role" value={role} />
        {error && <p className="text-sm text-coral">{error}</p>}
        <Button className="w-full" disabled={pending}>
          {pending ? "Creating…" : "Continue"}
        </Button>
      </form>
    </div>
  );
}
