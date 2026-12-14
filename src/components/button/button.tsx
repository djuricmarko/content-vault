import type { ComponentProps } from "react";
import Link from "next/link";
import { Button as BaseButton } from "@base-ui/react/button";
import styles from "./button.module.css";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "icon" | "icon-sm";

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

function buttonClassName({ variant = "primary", size = "md", className }: StyleProps) {
  return [styles.button, styles[variant], styles[size], className].filter(Boolean).join(" ");
}

type ButtonProps = ComponentProps<"button"> & StyleProps;

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return (
    <BaseButton
      type={type}
      className={buttonClassName({ variant, size, className })}
      {...props}
    />
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & StyleProps;

/** A link styled as a button, so we never nest <button> inside <a>. */
export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClassName({ variant, size, className })} {...props} />;
}
