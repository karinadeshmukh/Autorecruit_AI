export async function sendOtpEmail(to: string, code: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY is not configured" };
  }

  const from = process.env.RESEND_FROM_EMAIL || "AutoRecruit AI <onboarding@resend.dev>";

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `${code} is your AutoRecruit AI verification code`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #F6F3EC; border-radius: 16px;">
          <h2 style="margin: 0 0 8px; color: #111111;">Verify your email</h2>
          <p style="color: #6B675F; font-size: 14px; margin: 0 0 20px;">
            Enter this 6-digit code to verify your email address on AutoRecruit AI. It expires in 10 minutes.
          </p>
          <div style="background: #FFFEFB; border: 1px solid #e5e5e5; border-radius: 12px; padding: 16px; text-align: center; font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #111111;">
            ${code}
          </div>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const err = await res.text().catch(() => "Failed to send email");
    return { ok: false, error: err };
  }

  return { ok: true };
}
