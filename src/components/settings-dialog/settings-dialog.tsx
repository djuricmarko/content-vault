"use client";

import { useActionState } from "react";
import { Download, Monitor, Moon, Sun } from "lucide-react";
import { updateProfile } from "@/actions/updateProfile";
import { Button } from "@/components/button";
import { Dialog } from "@/components/dialog";
import { Field } from "@/components/field";
import { Input } from "@/components/input";
import { useTheme, type Theme } from "@/components/theme-provider";
import { useToast } from "@/components/toast";
import type { Viewer } from "@/lib/data/profile";
import { PROFILE_NAME_MAX_LENGTH } from "@/lib/validation";
import styles from "./settings-dialog.module.css";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  viewer: Viewer;
}

const themeOptions: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function SettingsDialog({ open, onOpenChange, viewer }: Props) {
  const { theme, setTheme } = useTheme();

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Settings" size="md">
      <div className={styles.sections}>
        <section className={styles.section} aria-labelledby="settings-profile">
          <h3 id="settings-profile" className={styles.sectionTitle}>
            Profile
          </h3>
          <ProfileForm viewer={viewer} />
        </section>

        <section className={styles.section} aria-labelledby="settings-appearance">
          <h3 id="settings-appearance" className={styles.sectionTitle}>
            Appearance
          </h3>
          <div className={styles.themeOptions} role="radiogroup" aria-labelledby="settings-appearance">
            {themeOptions.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={theme === value}
                className={styles.themeOption}
                onClick={() => setTheme(value)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="settings-data">
          <h3 id="settings-data" className={styles.sectionTitle}>
            Your data
          </h3>
          <div className={styles.dataRow}>
            <p className={styles.muted}>
              Download every entry as Markdown files (one folder per category) plus a JSON backup.
            </p>
            {/* A plain link: the route streams a file download, which client navigation can't do. */}
            <a href="/dashboard/export" download className={styles.exportLink}>
              <Download size={15} aria-hidden="true" />
              Export
            </a>
          </div>
        </section>
      </div>
    </Dialog>
  );
}

interface ProfileFormState {
  success: boolean;
  error?: string;
}

function ProfileForm({ viewer }: { viewer: Viewer }) {
  const toastManager = useToast();

  async function submit(prevState: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
    const result = await updateProfile(prevState, formData);
    if (result.success) toastManager.add({ type: "success", title: "Profile saved" });
    return result;
  }

  const [state, formAction, isPending] = useActionState(submit, { success: false });

  return (
    <form action={formAction} className={styles.profileForm}>
      <div className={styles.nameRow}>
        <Field id="settings-first-name" label="First name">
          <Input
            id="settings-first-name"
            name="name"
            defaultValue={viewer.firstName}
            maxLength={PROFILE_NAME_MAX_LENGTH}
            autoComplete="given-name"
            required
          />
        </Field>
        <Field id="settings-last-name" label="Last name">
          <Input
            id="settings-last-name"
            name="surname"
            defaultValue={viewer.lastName}
            maxLength={PROFILE_NAME_MAX_LENGTH}
            autoComplete="family-name"
            required
          />
        </Field>
      </div>
      <div className={styles.profileFooter}>
        <span className={styles.muted}>{viewer.email}</span>
        <Button type="submit" variant="secondary" size="sm" disabled={isPending}>
          {isPending ? "Saving…" : "Save profile"}
        </Button>
      </div>
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
