import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/mongodb";
import { OtpCode } from "@/models/OtpCode";
import { sendOtpEmail } from "@/lib/email";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "")
    .toLowerCase()
    .trim();

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Valid email required" }, { status: 400 });
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const codeHash = await bcrypt.hash(code, 8);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await dbConnect();
  await OtpCode.deleteMany({ email });
  await OtpCode.create({ email, codeHash, verified: false, expiresAt });

  const sent = await sendOtpEmail(email, code);
  if (!sent.ok) {
    return NextResponse.json({ error: sent.error || "Could not send OTP email" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
