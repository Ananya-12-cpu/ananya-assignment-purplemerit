"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, type ProfileValues } from "@/lib/schemas";
import { ImageCropper } from "./image-cropper";

const inputClass =
  "mt-1.5 h-10 w-full rounded-md border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-500";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 text-[13px] text-red-600">
      {message}
    </p>
  );
}

export function ProfileForm() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: "", lastName: "", username: "" },
    mode: "onChange",
  });
  const username = useWatch({ control, name: "username" });

  useEffect(() => {
    return () => {
      if (avatar) URL.revokeObjectURL(avatar);
    };
  }, [avatar]);

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-picking the same file
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be under 10 MB.");
      return;
    }
    setError(null);
    setCropSrc(URL.createObjectURL(file));
  }

  function closeCropper() {
    if (cropSrc) URL.revokeObjectURL(cropSrc);
    setCropSrc(null);
  }

  function onCropped(blob: Blob) {
    setAvatar(URL.createObjectURL(blob));
    closeCropper();
  }

  const onSubmit = handleSubmit((data) => {
    // TODO: persist profile to the backend.
    const params = new URLSearchParams({
      username: data.username,
      name: `${data.firstName} ${data.lastName}`,
    });
    router.push(`/create-website?${params}`);
  });

  return (
    <>
      <h1
        id="profile-title"
        className="text-center text-xl font-semibold text-neutral-800"
      >
        Complete your profile
      </h1>
      <p className="mt-3 text-center text-[13px] text-neutral-500">
        This is how fans will see you.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-5">
        <div className="relative mx-auto size-[60px]">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            aria-label="Upload profile photo"
            className="flex size-full items-center justify-center overflow-hidden rounded-full bg-neutral-200 text-neutral-500"
          >
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar} alt="" className="size-full object-cover" />
            ) : (
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
            )}
          </button>
          <span
            aria-hidden
            className="pointer-events-none absolute right-0 bottom-0 flex size-4 items-center justify-center rounded-full border-2 border-white bg-neutral-800 text-white"
          >
            <svg viewBox="0 0 24 24" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={onPick}
            className="hidden"
          />
        </div>

        {error && (
          <p role="alert" className="mt-2 text-center text-[13px] text-red-600">
            {error}
          </p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="first-name" className="text-[13px] font-medium text-neutral-800">
              First Name
            </label>
            <input
              id="first-name"
              autoComplete="given-name"
              placeholder="First name"
              aria-invalid={!!errors.firstName}
              {...register("firstName")}
              className={inputClass}
            />
            <FieldError message={errors.firstName?.message} />
          </div>
          <div>
            <label htmlFor="last-name" className="text-[13px] font-medium text-neutral-800">
              Last Name
            </label>
            <input
              id="last-name"
              autoComplete="family-name"
              placeholder="Last name"
              aria-invalid={!!errors.lastName}
              {...register("lastName")}
              className={inputClass}
            />
            <FieldError message={errors.lastName?.message} />
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="username" className="text-[13px] font-medium text-neutral-800">
            Username
          </label>
          <input
            id="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Choose a username"
            aria-invalid={!!errors.username}
            {...register("username", {
              setValueAs: (v: string) => v.toLowerCase().replace(/\s/g, ""),
              onChange: (e) => {
                e.target.value = e.target.value.toLowerCase().replace(/\s/g, "");
              },
            })}
            className={inputClass}
          />
          <FieldError message={errors.username?.message} />
        </div>

        <p className="mt-3 text-center text-[12px] text-neutral-500">
          creators.app/{username || "username"}
        </p>

        <button
          type="submit"
          disabled={!isValid}
          className="mt-4 h-10 w-full rounded-md bg-[#18181b] text-sm font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
        >
          Continue
        </button>
      </form>

      {cropSrc && (
        <ImageCropper src={cropSrc} onCancel={closeCropper} onApply={onCropped} />
      )}
    </>
  );
}
