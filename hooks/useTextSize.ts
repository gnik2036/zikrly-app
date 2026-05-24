import { useApp } from "@/context/AppContext";

export type TextSizeKey = "small" | "medium" | "large" | "xl";

const MULTIPLIERS: Record<TextSizeKey, number> = {
  small: 0.85,
  medium: 1,
  large: 1.2,
  xl: 1.4,
};

/**
 * Returns a `scale(base)` function that multiplies any font size by the
 * user's chosen text-size multiplier and rounds to a whole pixel.
 */
export function useTextSize() {
  const { settings } = useApp();
  const key: TextSizeKey = (settings.textSize as TextSizeKey) ?? "medium";
  const mult = MULTIPLIERS[key] ?? 1;
  return (base: number) => Math.round(base * mult);
}
