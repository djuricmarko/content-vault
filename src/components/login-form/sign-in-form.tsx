"use client";

import { useActionState, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowLeft, Loader2, MailCheck } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/button";
import { Field, describedBy } from "@/components/field";
import { Input } from "@/components/input";
import { createClient } from "@/lib/supabase/client";
import styles from "./login-form.module.css";

const emailSchema = z.email("Enter a valid email address.");
const RESEND_COOLDOWN_SECONDS = 30;

interface FormState {
  status: "idle" | "sent";
  email?: string;
  error?: string;
}

async function sendMagicLink(prevState: FormState, formData: FormData): Promise<FormState> {
  const parsed = emailSchema.safeParse(String(formData.get("email") ?? "").trim());
  if (!parsed.success) {
    return { status: "idle", error: parsed.error.issues[0].message, email: String(formData.get("email") ?? "") };
  }

  try {
    const { error } = await createClient().auth.signInWithOtp({
      email: parsed.data,
      options: { shouldCreateUser: true, emailRedirectTo: `${location.origin}/auth/callback` },
    });
    if (error) return { status: prevState.status, email: parsed.data, error: error.message };
    return { status: "sent", email: parsed.data };
  } catch (error: unknown) {
    return {
      status: prevState.status,
      email: parsed.data,
      error: error instanceof Error ? error.message : "An unexpected error occurred.",
    };
  }
}

export function SignInForm() {
  const [state, formAction, isPending] = useActionState(sendMagicLink, { status: "idle" });
  const [useDifferentEmail, setUseDifferentEmail] = useState(false);

  if (state.status === "sent" && !useDifferentEmail) {
    return (
      <SentPanel
        email={state.email ?? ""}
        error={state.error}
        isPending={isPending}
        formAction={formAction}
        onBack={() => setUseDifferentEmail(true)}
      />
    );
  }

  return (
    <div className={styles.form}>
      <GoogleButton />
      <div className={styles.divider}>
        <span>or continue with email</span>
      </div>
      <form action={formAction} className={styles.emailForm} onSubmit={() => setUseDifferentEmail(false)} noValidate>
        <Field id="email" label="Email address" error={state.error}>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={state.email}
            placeholder="you@example.com"
            autoComplete="email"
            inputMode="email"
            required
            aria-invalid={Boolean(state.error)}
            aria-describedby={describedBy("email", Boolean(state.error))}
          />
        </Field>
        <Button type="submit" className={styles.fullWidth} disabled={isPending}>
          {isPending && <Loader2 size={15} className={styles.spinner} aria-hidden="true" />}
          {isPending ? "Sending link…" : "Continue with email"}
        </Button>
      </form>
    </div>
  );
}

interface SentPanelProps {
  email: string;
  error?: string;
  isPending: boolean;
  formAction: (formData: FormData) => void;
  onBack: () => void;
}

function SentPanel({ email, error, isPending, formAction, onBack }: SentPanelProps) {
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  return (
    <div className={styles.sent} role="status">
      <div className={styles.sentIcon} aria-hidden="true">
        <MailCheck size={22} />
      </div>
      <h2 className={styles.sentTitle}>Check your email</h2>
      <p className={styles.sentText}>
        We sent a sign-in link to <strong>{email}</strong>. Open it on this device to continue. Can’t find it? Check
        your spam folder.
      </p>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <form action={formAction} onSubmit={() => setSecondsLeft(RESEND_COOLDOWN_SECONDS)} className={styles.sentActions}>
        <input type="hidden" name="email" value={email} />
        <Button type="submit" variant="secondary" className={styles.fullWidth} disabled={isPending || secondsLeft > 0}>
          {isPending ? "Sending…" : secondsLeft > 0 ? `Resend link in ${secondsLeft}s` : "Resend link"}
        </Button>
        <Button variant="ghost" className={styles.fullWidth} onClick={onBack}>
          <ArrowLeft size={15} aria-hidden="true" />
          Use a different email
        </Button>
      </form>
    </div>
  );
}

function GoogleButton() {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setIsRedirecting(true);
    setError(null);
    try {
      const { error: oauthError } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${location.origin}/auth/callback` },
      });
      // On success the browser navigates away, so only failures reach this point.
      if (oauthError) {
        setError(oauthError.message);
        setIsRedirecting(false);
      }
    } catch (caught: unknown) {
      setError(caught instanceof Error ? caught.message : "An unexpected error occurred.");
      setIsRedirecting(false);
    }
  }

  return (
    <>
      <Button variant="secondary" className={styles.fullWidth} onClick={handleClick} disabled={isRedirecting}>
        {isRedirecting ? (
          <Loader2 size={15} className={styles.spinner} aria-hidden="true" />
        ) : (
          <Image src="/google.svg" alt="" width={16} height={16} />
        )}
        {isRedirecting ? "Redirecting to Google…" : "Continue with Google"}
      </Button>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </>
  );
}
