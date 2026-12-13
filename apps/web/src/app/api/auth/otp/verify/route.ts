import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/mongodb";
import { OtpCode } from "@/models/OtpCode";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "")
    .toLowerCase()
    .trim();
  const code = String(body.code || "").trim();

  if (!email || code.length !== 6) {
    return NextResponse.json({ error: "Email and 6-digit code required" }, { status: 400 });
  }

  await dbConnect();
  const record = await OtpCode.findOne({ email, expiresAt: { $gt: new Date() } }).sort({ createdAt: -1 });
  if (!record) {
    return NextResponse.json({ error: "OTP expired or not found" }, { status: 400 });
  }

  const ok = await bcrypt.compare(code, record.codeHash);
  if (!ok) {
    return NextResponse.json({ error: "Invalid OTP code" }, { status: 400 });
  }

  record.verified = true;
  await record.save();

  return NextResponse.json({ ok: true });
}
