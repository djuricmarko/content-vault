"use client";

import { useActionState, useRef, useState, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { createCategory } from "@/actions/createCategory";
import { updateCategory } from "@/actions/updateCategory";
import type { ShellCategory } from "@/components/app-shell";
import { Button } from "@/components/button";
import { Dialog, DialogFooter } from "@/components/dialog";
import { Field, describedBy } from "@/components/field";
import { IconPicker } from "@/components/icon-picker";
import { Input } from "@/components/input";
import { useToast } from "@/components/toast";
import { CATEGORY_ICONS, type CategoryIconName } from "@/lib/category-icons";
import { CATEGORY_NAME_MAX_LENGTH } from "@/lib/validation";
import styles from "./category-dialog.module.css";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: ShellCategory;
}

export function CategoryDialog({ open, onOpenChange, category }: Props) {
  const isEdit = Boolean(category);
  const nameInputRef = useRef<HTMLInputElement>(null);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? "Edit category" : "New category"}
      description={isEdit ? "Rename the category or pick a different icon." : "Group related entries together."}
      initialFocus={nameInputRef}
    >
      {/* Popup content unmounts when closed, so each open starts with fresh form state. */}
      <CategoryForm category={category} nameInputRef={nameInputRef} onDone={() => onOpenChange(false)} />
    </Dialog>
  );
}

interface FormState {
  success: boolean;
  error?: string;
  categoryId?: string;
}

interface FormProps {
  category?: ShellCategory;
  nameInputRef: RefObject<HTMLInputElement | null>;
  onDone: () => void;
}

function CategoryForm({ category, nameInputRef, onDone }: FormProps) {
  const router = useRouter();
  const toastManager = useToast();
  const [name, setName] = useState(category?.name ?? "");
  const [icon, setIcon] = useState<CategoryIconName>(
    category && category.icon in CATEGORY_ICONS ? (category.icon as CategoryIconName) : "folder",
  );

  async function submit(prevState: FormState, formData: FormData): Promise<FormState> {
    const result = category ? await updateCategory(prevState, formData) : await createCategory(prevState, formData);

    if (result.success) {
      onDone();
      if (category) {
        toastManager.add({ type: "success", title: "Category updated" });
      } else if (result.categoryId) {
        router.push(`/dashboard/category/${result.categoryId}`);
      }
    }
    return result;
  }

  const [state, formAction, isPending] = useActionState(submit, { success: false });

  return (
    <form action={formAction} className={styles.form}>
      {category && <input type="hidden" name="id" value={category.id} />}
      <Field id="category-name" label="Name" error={state.error}>
        <div className={styles.row}>
          <IconPicker name="icon" value={icon} onValueChange={setIcon} />
          <Input
            ref={nameInputRef}
            id="category-name"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Recipes, Work notes, Ideas"
            maxLength={CATEGORY_NAME_MAX_LENGTH}
            autoComplete="off"
            required
            aria-invalid={Boolean(state.error)}
            aria-describedby={describedBy("category-name", Boolean(state.error))}
          />
        </div>
      </Field>
      <DialogFooter>
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending || name.trim().length === 0}>
          {isPending ? "Saving…" : category ? "Save changes" : "Create category"}
        </Button>
      </DialogFooter>
    </form>
  );
}
