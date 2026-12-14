"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import type { ShellCategory } from "@/components/app-shell";
import { CategoryIcon } from "@/components/category-icon";
import styles from "./entry-document.module.css";

interface Props {
  categories: ShellCategory[];
  value: string;
  onValueChange: (value: string) => void;
}

export function CategorySelect({ categories, value, onValueChange }: Props) {
  const current = categories.find((category) => category.id === value) ?? categories[0];
  const items = categories.map((category) => ({ value: category.id, label: category.name }));

  return (
    <Select.Root items={items} value={value} onValueChange={(next) => next && onValueChange(next as string)}>
      <Select.Trigger className={styles.categoryTrigger} aria-label={`Category: ${current.name}`}>
        <CategoryIcon name={current.icon} size={14} />
        <Select.Value />
        <ChevronDown size={12} aria-hidden="true" className={styles.categoryChevron} />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner sideOffset={6} align="start" alignItemWithTrigger={false} className={styles.selectPositioner}>
          <Select.Popup className={styles.selectPopup}>
            <Select.List>
              {categories.map((category) => (
                <Select.Item key={category.id} value={category.id} className={styles.selectItem}>
                  <CategoryIcon name={category.icon} size={14} />
                  <Select.ItemText className={styles.selectItemText}>{category.name}</Select.ItemText>
                  <Select.ItemIndicator className={styles.selectIndicator}>
                    <Check size={14} aria-hidden="true" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
