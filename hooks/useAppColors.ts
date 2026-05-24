import { useColorScheme } from "react-native";
import { useApp } from "@/context/AppContext";
import colors from "@/constants/colors";

export function useAppColors() {
  const { settings } = useApp();
  const systemScheme = useColorScheme();

  const effectiveScheme =
    settings.theme === "system" ? systemScheme : settings.theme;

  const palette =
    effectiveScheme === "dark" && "dark" in colors
      ? (colors as unknown as Record<string, typeof colors.light>).dark
      : colors.light;

  return { ...palette, radius: colors.radius };
}
