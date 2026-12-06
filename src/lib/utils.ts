import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Uppercase the first letter of a possibly-missing string safely. */
export function capitalize(s?: string | null) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""
}
