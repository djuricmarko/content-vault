"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { FileText, FolderPlus, Loader2, Search, Settings, SquarePen, SunMoon } from "lucide-react";
import { useAppShell } from "@/components/app-shell";
import { CategoryIcon } from "@/components/category-icon";
import { Kbd } from "@/components/kbd";
import { useTheme } from "@/components/theme-provider";
import styles from "./command-palette.module.css";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Popup className={styles.popup} aria-label="Search and commands">
          <PaletteContent onClose={() => onOpenChange(false)} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface SearchResults {
  query: string;
  entries: { id: string; title: string; excerpt: string; categoryName: string; categoryIcon: string }[];
  categories: { id: string; name: string; icon: string }[];
}

interface PaletteItem {
  key: string;
  group: string;
  label: string;
  detail?: string;
  icon: ReactNode;
  run: () => void;
}

function PaletteContent({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const shell = useAppShell();
  const { setTheme } = useTheme();
  const listRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(
      async () => {
        setIsLoading(true);
        try {
          const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal });
          if (response.ok) {
            setResults(await response.json());
            setActiveIndex(0);
          }
        } catch (error: unknown) {
          if (!(error instanceof DOMException && error.name === "AbortError")) console.error(error);
        } finally {
          if (!controller.signal.aborted) setIsLoading(false);
        }
      },
      query ? 150 : 0,
    );
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  const run = (action: () => void) => {
    onClose();
    action();
  };

  const toggleTheme = () => {
    const isDark =
      document.documentElement.dataset.theme === "dark" ||
      (!document.documentElement.dataset.theme && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setTheme(isDark ? "light" : "dark");
  };

  const needle = query.trim().toLowerCase();
  const actions: PaletteItem[] = [
    {
      key: "action-new-entry",
      group: "Actions",
      label: "Create new entry",
      icon: <SquarePen size={16} />,
      run: () => router.push("/dashboard/new"),
    },
    {
      key: "action-new-category",
      group: "Actions",
      label: "Create new category",
      icon: <FolderPlus size={16} />,
      run: () => shell.openCategoryDialog(),
    },
    { key: "action-theme", group: "Actions", label: "Toggle dark mode", icon: <SunMoon size={16} />, run: toggleTheme },
    { key: "action-settings", group: "Actions", label: "Open settings", icon: <Settings size={16} />, run: shell.openSettings },
  ].filter((action) => !needle || action.label.toLowerCase().includes(needle));

  const items: PaletteItem[] = [
    ...(results?.entries ?? []).map((entry) => ({
      key: `entry-${entry.id}`,
      group: needle ? "Entries" : "Recent",
      label: entry.title,
      detail: entry.categoryName,
      icon: <FileText size={16} />,
      run: () => router.push(`/dashboard/entry/${entry.id}`),
    })),
    ...(results?.categories ?? []).map((category) => ({
      key: `category-${category.id}`,
      group: "Categories",
      label: category.name,
      icon: <CategoryIcon name={category.icon} size={16} />,
      run: () => router.push(`/dashboard/category/${category.id}`),
    })),
    ...actions,
  ];

  const activeItem = items[Math.min(activeIndex, items.length - 1)];

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % Math.max(items.length, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + items.length) % Math.max(items.length, 1));
    } else if (event.key === "Enter" && activeItem) {
      event.preventDefault();
      run(activeItem.run);
    }
  }

  return (
    <>
      <div className={styles.inputRow}>
        {isLoading ? (
          <Loader2 size={16} className={styles.spinner} aria-hidden="true" />
        ) : (
          <Search size={16} aria-hidden="true" />
        )}
        <input
          className={styles.input}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search entries or type a command…"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-listbox"
          aria-autocomplete="list"
          aria-activedescendant={activeItem ? `palette-${activeItem.key}` : undefined}
          spellCheck={false}
        />
        <Kbd>Esc</Kbd>
      </div>

      <ul ref={listRef} id="palette-listbox" role="listbox" aria-label="Results" className={styles.list}>
        {items.map((item, index) => (
          <PaletteRow
            key={item.key}
            item={item}
            showGroup={index === 0 || items[index - 1].group !== item.group}
            isActive={item === activeItem}
            onHover={() => setActiveIndex(index)}
            onSelect={() => run(item.run)}
          />
        ))}
        {items.length === 0 && !isLoading && (
          <li className={styles.empty} role="presentation">
            No results for “{query}”
          </li>
        )}
      </ul>

      <div className={styles.footer} aria-hidden="true">
        <span>
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd> to navigate
        </span>
        <span>
          <Kbd>↵</Kbd> to open
        </span>
      </div>
    </>
  );
}

interface RowProps {
  item: PaletteItem;
  showGroup: boolean;
  isActive: boolean;
  onHover: () => void;
  onSelect: () => void;
}

function PaletteRow({ item, showGroup, isActive, onHover, onSelect }: RowProps) {
  return (
    <>
      {showGroup && (
        <li role="presentation" className={styles.group}>
          {item.group}
        </li>
      )}
      {/* Keyboard selection happens on the combobox input via aria-activedescendant. */}
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events */}
      <li
        id={`palette-${item.key}`}
        role="option"
        aria-selected={isActive}
        className={styles.option}
        onMouseMove={onHover}
        onClick={onSelect}
      >
        <span className={styles.optionIcon} aria-hidden="true">
          {item.icon}
        </span>
        <span className={styles.optionLabel}>{item.label}</span>
        {item.detail && <span className={styles.optionDetail}>{item.detail}</span>}
      </li>
    </>
  );
}
