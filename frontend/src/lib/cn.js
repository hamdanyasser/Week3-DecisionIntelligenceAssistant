import clsx from "clsx"

// Tiny wrapper so we can swap clsx for anything fancier later without
// touching every component. Used wherever we merge conditional classes.
export function cn(...inputs) {
  return clsx(...inputs)
}
