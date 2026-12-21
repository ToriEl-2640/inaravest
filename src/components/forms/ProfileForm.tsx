"use client";

/* eslint-disable @next/next/no-img-element */
import { useActionState } from "react";
import { updateProfileAction } from "@/app/actions/account";
import { Alert, Field, SubmitButton } from "@/components/ui/form";
import type { FormState } from "@/lib/actions-util";

export function ProfileForm({ user }: { user: { fullName: string; phoneNumber: string | null; profileImage: string | null } }) {
  const [s, action] = useActionState(updateProfileAction, {} as FormState);
  const e = s.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      {s.error && <Alert>{s.error}</Alert>}
      {s.message && <Alert tone="success">{s.message}</Alert>}
      <div className="flex items-center gap-4">
        {user.profileImage ? (
          <img src={user.profileImage} alt="Your profile picture" className="h-20 w-20 rounded-full object-cover" />
        ) : (
          <span className="grid h-20 w-20 place-items-center rounded-full bg-forest-800 font-display text-3xl text-gold-300">{user.fullName.charAt(0).toUpperCase()}</span>
        )}
        <div>
          <label htmlFor="f-profileImage" className="mb-1 block text-sm font-medium">Profile picture</label>
          <input id="f-profileImage" name="profileImage" type="file" accept="image/jpeg,image/png,image/webp" className="block text-sm file:mr-3 file:min-h-11 file:rounded-xl file:border-0 file:bg-forest-800 file:px-4 file:text-sm file:font-semibold file:text-white" />
          {e.profileImage && <p role="alert" className="mt-1 text-xs text-red-600">{e.profileImage}</p>}
        </div>
      </div>
      <Field label="Full name" name="fullName" defaultValue={user.fullName} error={e.fullName} />
      <Field label="Phone number" name="phoneNumber" type="tel" defaultValue={user.phoneNumber ?? ""} placeholder="0803 123 4567" error={e.phoneNumber} />
      <SubmitButton pendingText="Saving...">Save profile</SubmitButton>
    </form>
  );
}
