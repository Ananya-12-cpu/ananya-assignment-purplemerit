"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import {
  OTP_LENGTH,
  identifierSchemas,
  otpSchema,
  signInPasswordSchema,
  signUpPasswordSchema,
} from "@/lib/schemas";

type Method = "email" | "phone";

const RESEND_SECONDS = 30;

const COPY = {
  email: {
    label: "Email",
    toggle: "Use Mobile Number",
    placeholder: "you@email.com",
    type: "email",
    autoComplete: "email",
    inputMode: "email",
    cta: "Continue with Email",
  },
  phone: {
    label: "Mobile number",
    toggle: "Use Email",
    placeholder: "+91 00000 00000",
    type: "tel",
    autoComplete: "tel",
    inputMode: "tel",
    cta: "Send Code",
  },
} as const;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-[13px] text-red-600">
      {message}
    </p>
  );
}

export function SignInForm({ mode = "signin" }: { mode?: "signin" | "signup" }) {
  const isSignUp = mode === "signup";
  const router = useRouter();
  const [method, setMethod] = useState<Method>("email");
  const [step, setStep] = useState<"identify" | "password" | "reset" | "sent" | "otp">("identify");
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const c = COPY[method];

  const identifyForm = useForm<{ identifier: string }>({
    resolver: zodResolver(identifierSchemas[method]),
    defaultValues: { identifier: "" },
    mode: "onChange",
  });
  const passwordForm = useForm<{ password: string }>({
    resolver: zodResolver(isSignUp ? signUpPasswordSchema : signInPasswordSchema),
    defaultValues: { password: "" },
    mode: "onChange",
  });
  const otpForm = useForm<z.input<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: Array(OTP_LENGTH).fill("") },
    mode: "onChange",
  });

  const value = useWatch({ control: identifyForm.control, name: "identifier" });
  const otp = useWatch({ control: otpForm.control, name: "otp" });
  const identifierError = identifyForm.formState.errors.identifier?.message;
  const passwordError = passwordForm.formState.errors.password?.message;

  function switchMethod() {
    setMethod(method === "email" ? "phone" : "email");
    identifyForm.reset({ identifier: "" });
  }

  useEffect(() => {
    if (step !== "otp" || seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [step, seconds]);

  const onSubmit = identifyForm.handleSubmit(() => {
    if (method === "phone") {
      // TODO: request the verification code from the auth backend.
      startOtp();
      return;
    }
    setStep("password");
  });

  function startOtp() {
    otpForm.reset({ otp: Array(OTP_LENGTH).fill("") });
    setSeconds(RESEND_SECONDS);
    setStep("otp");
  }

  function setDigit(i: number, raw: string) {
    const digits = raw.replace(/\D/g, "");
    const next = [...otp];
    if (!digits) {
      next[i] = "";
    } else {
      digits.slice(0, OTP_LENGTH - i).split("").forEach((d, k) => (next[i + k] = d));
    }
    otpForm.setValue("otp", next, { shouldValidate: true });
    if (digits) otpRefs.current[Math.min(i + digits.length, OTP_LENGTH - 1)]?.focus();
  }

  function onOtpKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
    if (e.key === "ArrowLeft" && i > 0) otpRefs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < OTP_LENGTH - 1) otpRefs.current[i + 1]?.focus();
  }

  const onVerify = otpForm.handleSubmit(() => {
    // TODO: verify the code with the auth backend.
    router.push("/profile");
  });

  const onCreate = passwordForm.handleSubmit(() => {
    // TODO: wire up to the auth backend.
    router.push("/profile");
  });

  function backToIdentify() {
    setStep("identify");
    passwordForm.reset({ password: "" });
    setShowPassword(false);
  }

  if (step === "otp") {
    const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
    const ss = String(seconds % 60).padStart(2, "0");
    return (
      <div>
        <button
          type="button"
          onClick={backToIdentify}
          aria-label="Back"
          className="-ml-1 flex size-6 items-center justify-center rounded text-neutral-500 hover:text-neutral-900"
        >
          <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        <h1 id="sign-in-title" className="mt-6 text-base font-semibold text-neutral-800">
          Enter verification code
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          We sent a 6-digit code to {value.trim()}.
        </p>

        <form onSubmit={onVerify} className="mt-5">
          <div className="flex justify-between gap-2">
            {otp.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  otpRefs.current[i] = el;
                }}
                value={d}
                onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => onOtpKeyDown(i, e)}
                onFocus={(e) => e.target.select()}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                autoFocus={i === 0}
                maxLength={OTP_LENGTH}
                aria-label={`Digit ${i + 1}`}
                className="size-10 rounded-md border border-neutral-200 bg-white text-center text-base text-neutral-900 outline-none focus:border-neutral-500"
              />
            ))}
          </div>

          <p className="mt-4 text-center text-[13px] text-neutral-500">
            Didn&apos;t get a code?{" "}
            {seconds > 0 ? (
              <>
                Resend in{" "}
                <span className="font-semibold tabular-nums text-neutral-700">
                  {mm}:{ss}
                </span>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  // TODO: re-send the code via the auth backend.
                  startOtp();
                }}
                className="font-semibold text-neutral-700 hover:underline"
              >
                Resend
              </button>
            )}
          </p>

          <button
            type="submit"
            disabled={!otpForm.formState.isValid}
            className="mt-4 h-10 w-full rounded-md bg-[#222] text-sm font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
          >
            Verify
          </button>
          <FieldError message={otpForm.formState.errors.otp?.message} />
        </form>
      </div>
    );
  }

  if (step === "reset" || step === "sent") {
    const sent = step === "sent";
    return (
      <div>
        <button
          type="button"
          onClick={() => setStep(sent ? "reset" : "password")}
          aria-label="Back"
          className="-ml-1 flex size-6 items-center justify-center rounded text-neutral-500 hover:text-neutral-900"
        >
          <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="mt-4 flex h-10 items-center justify-between rounded-md bg-[#f0eeea] px-3 text-sm text-neutral-800">
          <span className="truncate">{value.trim()}</span>
          <button type="button" onClick={backToIdentify} className="ml-3 font-semibold hover:underline">
            Edit
          </button>
        </div>

        <h1 id="sign-in-title" className="mt-6 text-base font-semibold text-neutral-800">
          {sent ? "Check your inbox" : "Reset your password"}
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          {sent
            ? `We've sent a password reset link to ${value.trim()}.`
            : "We'll send a reset link to the email above."}
        </p>

        {sent ? (
          <>
            <button
              type="button"
              onClick={backToIdentify}
              className="mt-4 h-10 w-full rounded-md bg-[#222] text-sm font-medium text-white transition-colors hover:bg-black"
            >
              Back to Log In
            </button>
            <p className="mt-4 text-[13px] text-neutral-500">
              Didn&apos;t get it?{" "}
              <button
                type="button"
                onClick={() => {
                  // TODO: re-send the reset link via the auth backend.
                }}
                className="font-semibold text-neutral-700 hover:underline"
              >
                Resend link
              </button>
            </p>
          </>
        ) : (
          <button
            type="button"
            onClick={() => {
              // TODO: request the reset link from the auth backend.
              setStep("sent");
            }}
            className="mt-4 h-10 w-full rounded-md bg-[#222] text-sm font-medium text-white transition-colors hover:bg-black"
          >
            Send Reset Link
          </button>
        )}
      </div>
    );
  }

  if (step === "password") {
    return (
      <div>
        <button
          type="button"
          onClick={backToIdentify}
          aria-label="Back"
          className="-ml-1 flex size-6 items-center justify-center rounded text-neutral-500 hover:text-neutral-900"
        >
          <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="mt-4 flex h-10 items-center justify-between rounded-md bg-[#f0eeea] px-3 text-sm text-neutral-800">
          <span className="truncate">{value.trim()}</span>
          <button type="button" onClick={backToIdentify} className="ml-3 font-semibold hover:underline">
            Edit
          </button>
        </div>

        <h1 id="sign-in-title" className="mt-6 text-base font-semibold text-neutral-800">
          {isSignUp ? "Create a password" : "Enter your password"}
        </h1>
        {isSignUp && (
          <p className="mt-1 text-sm text-neutral-500">
            You&apos;re creating a new Creators.app account.
          </p>
        )}

        <form onSubmit={onCreate} className="mt-4">
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              autoFocus
              placeholder={isSignUp ? "Create a password" : "Enter your password"}
              aria-label="Password"
              aria-invalid={!!passwordError}
              {...passwordForm.register("password")}
              className="h-10 w-full rounded-md border border-neutral-200 bg-white pr-10 pl-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-neutral-600 hover:text-neutral-900"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
                {showPassword && <path d="M3 3l18 18" />}
              </svg>
            </button>
          </div>
          <FieldError message={passwordError} />

          {isSignUp ? (
            <p className="mt-2 text-[13px] text-neutral-500">
              Use 8+ characters with a mix of letters, numbers &amp; symbols.
            </p>
          ) : (
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setStep("reset")}
                className="text-sm text-neutral-600 hover:text-neutral-900 hover:underline font-semibold"
              >
                Forgot password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={!passwordForm.formState.isValid}
            className="mt-4 h-10 w-full rounded-md bg-[#222] text-sm font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
          >
            {isSignUp ? "Create Account" : "Sign in"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <>
        <div
          aria-hidden
          className="mx-auto size-14 rounded-full bg-[conic-gradient(#e5e5e5_25%,#f5f5f5_0_50%,#e5e5e5_0_75%,#f5f5f5_0)] bg-[length:10px_10px]"
        />
        <h1
          id="sign-in-title"
          className="mt-6 text-center text-lg font-semibold text-neutral-800"
        >
          Welcome to Creators.app
        </h1>
        <p className="mt-1.5 text-center text-sm text-neutral-500">
          Please sign in or sign up below.
        </p>

      <form onSubmit={onSubmit} noValidate className="mt-7">
        <div className="flex items-center justify-between">
          <label htmlFor="identifier" className="text-sm font-medium text-neutral-800">
            {c.label}
          </label>
          <button
            type="button"
            onClick={switchMethod}
            className="flex items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900"
          >
            {method === "phone" ? <MailIcon /> : <span aria-hidden className="size-2.5 rounded-[2px] border border-neutral-400" />}
            {c.toggle}
          </button>
        </div>

        <input
          id="identifier"
          type={c.type}
          inputMode={c.inputMode}
          autoComplete={c.autoComplete}
          placeholder={c.placeholder}
          aria-invalid={!!identifierError}
          {...identifyForm.register("identifier")}
          className="mt-2 h-10 w-full rounded-md border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-500"
        />
        <FieldError message={identifierError} />

        <button
          type="submit"
          disabled={!identifyForm.formState.isValid}
          className="mt-4 h-10 w-full rounded-md bg-[#222] text-sm font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
        >
          {c.cta}
        </button>
      </form>

      {method === "email" && (
        <>
      <hr className="-mx-8 mt-6 border-neutral-200" />

      <div className="mt-6 flex flex-col gap-2">
        <button
          type="button"
          className="flex h-9 w-full items-center justify-center gap-2 rounded-md border border-neutral-200 bg-neutral-50 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100"
        >
          <GoogleIcon />
          Sign in with Google
        </button>
        <button
          type="button"
          className="flex h-9 w-full items-center justify-center gap-2 rounded-md border border-neutral-200 bg-neutral-50 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100"
        >
          <AppleIcon />
          Sign in with Apple
        </button>
      </div>
        </>
      )}
    </>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-3.5" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.3 5.7c4.3-4 6.8-9.9 6.8-17.1z" />
      <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.3-5.7c-2 1.4-4.7 2.3-8.6 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden>
      <path
        fill="currentColor"
        d="M16.4 12.6c0-2.4 2-3.5 2.1-3.6-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.400 1.200 9.800.8 1.200 1.800 2.500 3 2.500 1.200 0 1.700-.8 3.200-.8s1.900.8 3.200.8c1.300 0 2.200-1.200 3-2.400.9-1.400 1.300-2.700 1.300-2.800-.1 0-2.600-1-2.600-4.100zM14 5.500c.7-.8 1.100-1.900 1-3-1 0-2.100.7-2.800 1.500-.6.700-1.200 1.800-1 2.900 1.100.1 2.100-.6 2.800-1.400z"
      />
    </svg>
  );
}
