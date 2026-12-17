import { z } from "zod";

export const OTP_LENGTH = 6;

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address.");

export const phoneSchema = z
  .string()
  .trim()
  .min(1, "Enter your mobile number.")
  .regex(/^\+?[\d\s\-()]+$/, "Use digits only.")
  .refine((v) => v.replace(/\D/g, "").length >= 10, "Enter a valid mobile number.");

export const identifierSchemas = {
  email: z.object({ identifier: emailSchema }),
  phone: z.object({ identifier: phoneSchema }),
} as const;

export const signInPasswordSchema = z.object({
  password: z.string().min(1, "Enter your password."),
});

export const signUpPasswordSchema = z.object({
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .regex(/[A-Za-z]/, "Include at least one letter.")
    .regex(/\d/, "Include at least one number."),
});

export const otpSchema = z.object({
  otp: z
    .array(z.string())
    .length(OTP_LENGTH)
    .refine((d) => d.every((x) => /^\d$/.test(x)), "Enter the full 6-digit code."),
});

export const profileSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name.").max(50, "Too long."),
  lastName: z.string().trim().min(1, "Enter your last name.").max(50, "Too long."),
  username: z
    .string()
    .min(3, "Use at least 3 characters.")
    .max(30, "Use at most 30 characters.")
    .regex(/^[a-z0-9_.]+$/, "Use only lowercase letters, numbers, . and _."),
});

export type ProfileValues = z.infer<typeof profileSchema>;
