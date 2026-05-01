import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().min(1, "Email or phone is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const userSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(1, "Phone is required"),
  password: z.string(),
  role: z.enum(["ADMIN", "RESIDENT", "GUARD"]),
  houseId: z.string().optional(),
}).superRefine((value, ctx) => {
  if (value.password && value.password.length < 8) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["password"], message: "Password must be at least 8 characters" });
  }
  if (value.role === "RESIDENT" && !value.houseId) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["houseId"], message: "Residents must be assigned to a house" });
  }
});

export const houseSchema = z.object({
  houseNumber: z.string().min(1, "House number is required"),
  streetName: z.string().min(1, "Street name is required"),
  description: z.string().optional(),
});

export const gateSchema = z.object({
  name: z.string().min(1, "Gate name is required"),
});

export const inviteSchema = z.object({
  visitorName: z.string().min(1, "Visitor name is required"),
  visitorPhone: z.string().min(1, "Visitor phone is required"),
  purpose: z.string().min(1, "Purpose is required"),
  validFrom: z.string().min(1, "Start time is required"),
  validUntil: z.string().min(1, "End time is required"),
}).refine((value) => new Date(value.validUntil) > new Date(value.validFrom), {
  path: ["validUntil"],
  message: "End time must be after start time",
});

export const otpSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit OTP"),
});
