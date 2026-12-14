import {
  Archive,
  Book,
  Bookmark,
  Briefcase,
  Camera,
  Code,
  Coffee,
  Dumbbell,
  Film,
  Folder,
  Gamepad2,
  Globe,
  GraduationCap,
  Heart,
  House,
  Leaf,
  Lightbulb,
  Music,
  Palette,
  Pen,
  Plane,
  ShoppingBag,
  Star,
  Utensils,
  type LucideIcon,
} from "lucide-react";

// Keys are persisted in categories.icon. Never rename a key; only add new ones.
export const CATEGORY_ICONS = {
  folder: { icon: Folder, label: "Folder" },
  book: { icon: Book, label: "Book" },
  bookmark: { icon: Bookmark, label: "Bookmark" },
  star: { icon: Star, label: "Star" },
  heart: { icon: Heart, label: "Heart" },
  code: { icon: Code, label: "Code" },
  music: { icon: Music, label: "Music" },
  camera: { icon: Camera, label: "Camera" },
  globe: { icon: Globe, label: "Globe" },
  briefcase: { icon: Briefcase, label: "Briefcase" },
  "graduation-cap": { icon: GraduationCap, label: "Graduation cap" },
  lightbulb: { icon: Lightbulb, label: "Lightbulb" },
  palette: { icon: Palette, label: "Palette" },
  "shopping-bag": { icon: ShoppingBag, label: "Shopping bag" },
  "gamepad-2": { icon: Gamepad2, label: "Gamepad" },
  plane: { icon: Plane, label: "Plane" },
  home: { icon: House, label: "Home" },
  utensils: { icon: Utensils, label: "Utensils" },
  dumbbell: { icon: Dumbbell, label: "Dumbbell" },
  leaf: { icon: Leaf, label: "Leaf" },
  film: { icon: Film, label: "Film" },
  pen: { icon: Pen, label: "Pen" },
  coffee: { icon: Coffee, label: "Coffee" },
  archive: { icon: Archive, label: "Archive" },
} satisfies Record<string, { icon: LucideIcon; label: string }>;

export type CategoryIconName = keyof typeof CATEGORY_ICONS;

export const CATEGORY_ICON_NAMES = Object.keys(CATEGORY_ICONS) as [CategoryIconName, ...CategoryIconName[]];

export function getCategoryIcon(name: string): LucideIcon {
  return (CATEGORY_ICONS as Record<string, { icon: LucideIcon }>)[name]?.icon ?? Folder;
}
