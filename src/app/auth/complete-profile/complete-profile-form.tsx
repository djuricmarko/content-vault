"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { updateProfile } from "@/actions/updateProfile";
import { Button } from "@/components/button";
import { Field } from "@/components/field";
import { Input } from "@/components/input";
import { PROFILE_NAME_MAX_LENGTH } from "@/lib/validation";
import styles from "./complete-profile-form.module.css";

interface FormState {
  success: boolean;
  error?: string;
}

export function CompleteProfileForm({ email }: { email: string }) {
  const router = useRouter();

  async function submit(prevState: FormState, formData: FormData): Promise<FormState> {
    const result = await updateProfile(prevState, formData);
    if (result.success) router.replace("/dashboard");
    return result;
  }

  const [state, formAction, isPending] = useActionState(submit, { success: false });

  return (
    <form action={formAction} className={styles.form}>
      <div className={styles.row}>
        <Field id="first-name" label="First name">
          <Input
            id="first-name"
            name="name"
            autoComplete="given-name"
            maxLength={PROFILE_NAME_MAX_LENGTH}
            required
          />
        </Field>
        <Field id="last-name" label="Last name">
          <Input id="last-name" name="surname" autoComplete="family-name" maxLength={PROFILE_NAME_MAX_LENGTH} required />
        </Field>
      </div>
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
      <Button type="submit" className={styles.submit} disabled={isPending || state.success}>
        {isPending || state.success ? "Setting things up…" : "Continue"}
      </Button>
      <p className={styles.footnote}>Signed in as {email}</p>
    </form>
  );
}
