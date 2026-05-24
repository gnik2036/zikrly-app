import type { TextStyle } from "react-native";
import { useAppColors } from "./useAppColors";
import { useTextSize } from "./useTextSize";
import { useTranslation } from "./useTranslation";

/**
 * Centralised typography system.
 * Returns ready-to-use TextStyle objects that respect:
 *  - the active colour palette (light / dark / system)
 *  - the user's chosen text-size scale (small / medium / large / xl)
 *  - the current UI direction (RTL for Arabic, LTR for English)
 *
 * Usage:
 *   const typo = useTypography();
 *   <Text style={typo.screenTitle}>…</Text>
 */
export function useTypography() {
  const colors = useAppColors();
  const scale = useTextSize();
  const { isRTL } = useTranslation();

  const dir = isRTL ? "right" : "left";

  return {
    // ─── Screen / section headings ──────────────────────────────
    screenTitle: {
      fontSize: scale(28),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
      textAlign: dir,
    } as TextStyle,

    sectionLabel: {
      fontSize: scale(11),
      fontFamily: "Cairo_600SemiBold",
      color: colors.mutedForeground,
      textAlign: dir,
      letterSpacing: 0.6,
    } as TextStyle,

    // ─── Arabic content (always right-aligned, always RTL) ──────
    arabicDisplay: {
      fontSize: scale(26),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
      textAlign: "right",
      writingDirection: "rtl",
      lineHeight: scale(44),
    } as TextStyle,

    arabicCard: {
      fontSize: scale(22),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
      textAlign: "right",
      writingDirection: "rtl",
      lineHeight: scale(36),
    } as TextStyle,

    // ─── Counter ────────────────────────────────────────────────
    counterNumber: {
      fontSize: scale(56),
      fontFamily: "Cairo_900Black",
      color: colors.foreground,
    } as TextStyle,

    focusNumber: {
      fontSize: scale(64),
      fontFamily: "Cairo_900Black",
      color: colors.primaryForeground,
    } as TextStyle,

    // ─── Body / form ────────────────────────────────────────────
    body: {
      fontSize: scale(15),
      fontFamily: "Cairo_400Regular",
      color: colors.foreground,
      textAlign: dir,
      lineHeight: scale(24),
    } as TextStyle,

    rowLabel: {
      fontSize: scale(15),
      fontFamily: "Cairo_500Medium",
      color: colors.foreground,
    } as TextStyle,

    // ─── Secondary / muted ──────────────────────────────────────
    caption: {
      fontSize: scale(12),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      textAlign: dir,
    } as TextStyle,

    transliteration: {
      fontSize: scale(13),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
    } as TextStyle,

    // ─── Buttons ────────────────────────────────────────────────
    buttonLabel: {
      fontSize: scale(16),
      fontFamily: "Cairo_700Bold",
      color: colors.primaryForeground,
    } as TextStyle,

    buttonLabelSecondary: {
      fontSize: scale(16),
      fontFamily: "Cairo_700Bold",
      color: colors.primary,
    } as TextStyle,

    // ─── Stats ──────────────────────────────────────────────────
    statValue: {
      fontSize: scale(28),
      fontFamily: "Cairo_900Black",
      color: colors.foreground,
    } as TextStyle,

    statLabel: {
      fontSize: scale(12),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      opacity: 0.8,
    } as TextStyle,

    // ─── Empty states ────────────────────────────────────────────
    emptyTitle: {
      fontSize: scale(17),
      fontFamily: "Cairo_600SemiBold",
      color: colors.mutedForeground,
      textAlign: "center",
    } as TextStyle,

    emptyDesc: {
      fontSize: scale(14),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
      lineHeight: scale(22),
    } as TextStyle,

    // ─── Onboarding ──────────────────────────────────────────────
    onboardingTitle: {
      fontSize: scale(30),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
      textAlign: "center",
      lineHeight: scale(42),
    } as TextStyle,

    onboardingSubtitle: {
      fontSize: scale(16),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
      lineHeight: scale(26),
    } as TextStyle,
  };
}
