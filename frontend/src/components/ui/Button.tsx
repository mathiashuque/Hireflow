"use client";

import { motion } from "motion/react";
import { tapScale } from "@/lib/motion";
import { buttonStyles, type ButtonSize, type ButtonVariant } from "@/components/ui/buttonStyles";

type ButtonProps = React.ComponentProps<typeof motion.button> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

/** Shared button primitive with restrained tap feedback; native <button> semantics preserved. */
export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return (
    <motion.button
      type={type}
      whileTap={props.disabled ? undefined : tapScale.whileTap}
      transition={tapScale.transition}
      className={`${buttonStyles({ variant, size })} ${className ?? ""}`}
      {...props}
    />
  );
}
