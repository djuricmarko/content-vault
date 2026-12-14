"use client";

import { useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Menu } from "@base-ui/react/menu";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { ArrowDownUp, Check, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/button";
import { MenuContent } from "@/components/menu";
import type { EntrySort } from "@/lib/data/entries";
import { ENTRIES_VIEW_COOKIE, setPreferenceCookie, type EntriesView } from "@/lib/preferences";
import styles from "./entry-list.module.css";

const sortLabels: Record<EntrySort, string> = {
  updated: "Last edited",
  created: "Date created",
  title: "Title",
};

interface Props {
  count: number;
  sort: EntrySort;
  view: EntriesView;
}

export function EntriesToolbar({ count, sort, view }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function handleSortChange(value: EntrySort) {
    const params = new URLSearchParams(searchParams);
    if (value === "updated") params.delete("sort");
    else params.set("sort", value);
    const query = params.toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  function handleViewChange(values: string[]) {
    const next = values[0] as EntriesView | undefined;
    if (!next || next === view) return;
    setPreferenceCookie(ENTRIES_VIEW_COOKIE, next);
    startTransition(() => router.refresh());
  }

  return (
    <div className={styles.toolbar} aria-busy={isPending}>
      <p className={styles.count}>
        {count} {count === 1 ? "entry" : "entries"}
      </p>
      <div className={styles.toolbarControls}>
        <Menu.Root>
          <Menu.Trigger render={<Button variant="ghost" size="sm" />}>
            <ArrowDownUp size={14} aria-hidden="true" />
            {sortLabels[sort]}
          </Menu.Trigger>
          <MenuContent align="end">
            <Menu.RadioGroup value={sort} onValueChange={(value) => handleSortChange(value as EntrySort)}>
              {(Object.keys(sortLabels) as EntrySort[]).map((option) => (
                <Menu.RadioItem key={option} value={option} className={styles.sortItem} closeOnClick>
                  <Menu.RadioItemIndicator className={styles.sortIndicator} keepMounted>
                    <Check size={14} aria-hidden="true" />
                  </Menu.RadioItemIndicator>
                  {sortLabels[option]}
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </MenuContent>
        </Menu.Root>
        <ToggleGroup value={[view]} onValueChange={handleViewChange} className={styles.viewToggle} aria-label="Layout">
          <Toggle value="list" aria-label="List view" className={styles.viewOption}>
            <List size={15} aria-hidden="true" />
          </Toggle>
          <Toggle value="grid" aria-label="Grid view" className={styles.viewOption}>
            <LayoutGrid size={15} aria-hidden="true" />
          </Toggle>
        </ToggleGroup>
      </div>
    </div>
  );
}
