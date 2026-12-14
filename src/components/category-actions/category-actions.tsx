"use client";

import { Menu } from "@base-ui/react/menu";
import { Ellipsis, Pencil, Plus, Trash2 } from "lucide-react";
import { useAppShell, type ShellCategory } from "@/components/app-shell";
import { Button } from "@/components/button";
import { MenuContent, MenuItem, MenuSeparator } from "@/components/menu";

export function CategoryMenu({ category }: { category: ShellCategory }) {
  const { openCategoryDialog, confirmDeleteCategory } = useAppShell();

  return (
    <Menu.Root>
      <Menu.Trigger render={<Button variant="ghost" size="icon" aria-label="Category options" />}>
        <Ellipsis size={16} aria-hidden="true" />
      </Menu.Trigger>
      <MenuContent align="end">
        <MenuItem icon={Pencil} onClick={() => openCategoryDialog(category)}>
          Rename & change icon
        </MenuItem>
        <MenuSeparator />
        <MenuItem icon={Trash2} destructive onClick={() => confirmDeleteCategory(category)}>
          Delete category
        </MenuItem>
      </MenuContent>
    </Menu.Root>
  );
}

export function CreateCategoryButton({ variant = "primary" }: { variant?: "primary" | "secondary" }) {
  const { openCategoryDialog } = useAppShell();

  return (
    <Button variant={variant} onClick={() => openCategoryDialog()}>
      <Plus size={15} aria-hidden="true" />
      Create category
    </Button>
  );
}
