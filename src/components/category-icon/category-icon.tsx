import { createElement } from "react";
import { getCategoryIcon } from "@/lib/category-icons";

interface Props {
  name: string;
  size?: number;
  className?: string;
}

export function CategoryIcon({ name, size = 16, className }: Props) {
  return createElement(getCategoryIcon(name), { size, className, "aria-hidden": true, strokeWidth: 1.75 });
}
