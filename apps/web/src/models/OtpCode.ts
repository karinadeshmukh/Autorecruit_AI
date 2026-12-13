import mongoose, { Schema, models } from "mongoose";

const OtpCodeSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, index: true },
    codeHash: { type: String, required: true },
    verified: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true }
);

export const OtpCode = models.OtpCode || mongoose.model("OtpCode", OtpCodeSchema);
