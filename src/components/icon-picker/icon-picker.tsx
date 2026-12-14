"use client";

import { Popover } from "@base-ui/react/popover";
import { ChevronDown } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { CATEGORY_ICONS, type CategoryIconName } from "@/lib/category-icons";
import styles from "./icon-picker.module.css";

interface Props {
  name: string;
  value: CategoryIconName;
  onValueChange: (value: CategoryIconName) => void;
}

const iconEntries = Object.entries(CATEGORY_ICONS) as [CategoryIconName, { label: string }][];

export function IconPicker({ name, value, onValueChange }: Props) {
  return (
    <Popover.Root>
      <input type="hidden" name={name} value={value} />
      <Popover.Trigger className={styles.trigger} aria-label={`Icon: ${CATEGORY_ICONS[value].label}. Change icon`}>
        <CategoryIcon name={value} size={16} />
        <ChevronDown size={12} aria-hidden="true" className={styles.chevron} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="start" className={styles.positioner}>
          <Popover.Popup className={styles.popup}>
            <div role="radiogroup" aria-label="Category icon" className={styles.grid}>
              {iconEntries.map(([iconName, { label }]) => (
                <Popover.Close
                  key={iconName}
                  role="radio"
                  aria-checked={value === iconName}
                  aria-label={label}
                  title={label}
                  className={styles.option}
                  onClick={() => onValueChange(iconName)}
                >
                  <CategoryIcon name={iconName} size={16} />
                </Popover.Close>
              ))}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
