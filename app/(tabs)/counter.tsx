import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppColors } from "@/hooks/useAppColors";
import { useTextSize } from "@/hooks/useTextSize";
import { useTranslation } from "@/hooks/useTranslation";
import { useZikr } from "@/context/ZikrContext";
import { CircularProgress } from "@/components/CircularProgress";

export default function CounterTab() {
  const colors = useAppColors();
  const scale = useTextSize();
  const { t, isRTL } = useTranslation();
  const { currentSession, activeZikr } = useZikr();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const progress = currentSession
    ? currentSession.count / Math.max(currentSession.targetCount, 1)
    : 0;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
      paddingTop: topPad,
      paddingBottom: Platform.OS === "web" ? 100 : insets.bottom + 80,
    },
    noSessionContainer: {
      alignItems: "center",
      gap: 16,
      paddingHorizontal: 40,
    },
    noSessionTitle: {
      fontSize: scale(22),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
      textAlign: "center",
    },
    noSessionDesc: {
      fontSize: scale(15),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
      lineHeight: scale(23),
    },
    goBtn: {
      backgroundColor: colors.primary,
      paddingHorizontal: 28,
      paddingVertical: 14,
      borderRadius: colors.radius,
    },
    goBtnText: {
      fontSize: scale(16),
      fontFamily: "Cairo_700Bold",
      color: colors.primaryForeground,
    },
    progressContainer: {
      alignItems: "center",
      gap: 4,
    },
    countLabel: {
      fontSize: scale(52),
      fontFamily: "Cairo_900Black",
      color: colors.foreground,
    },
    targetLabel: {
      fontSize: scale(16),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
    },
    zikrText: {
      fontSize: scale(24),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
      textAlign: "center",
      writingDirection: "rtl",
      marginTop: 28,
      paddingHorizontal: 32,
      lineHeight: scale(38),
    },
    continueBtn: {
      marginTop: 32,
      backgroundColor: colors.primary,
      paddingHorizontal: 36,
      paddingVertical: 16,
      borderRadius: colors.radius + 4,
    },
    continueBtnText: {
      fontSize: scale(17),
      fontFamily: "Cairo_700Bold",
      color: colors.primaryForeground,
    },
    statusRow: {
      flexDirection: isRTL ? "row-reverse" : "row",
      gap: 8,
      marginTop: 8,
    },
    badge: {
      backgroundColor: currentSession?.isComplete ? colors.accent : colors.secondary,
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 20,
    },
    badgeText: {
      fontSize: scale(12),
      fontFamily: "Cairo_600SemiBold",
      color: currentSession?.isComplete ? colors.accentForeground : colors.primary,
    },
  });

  if (!currentSession || !activeZikr) {
    return (
      <View style={styles.container}>
        <View style={styles.noSessionContainer}>
          <Ionicons name="radio-button-on-outline" size={64} color={colors.border} />
          <Text style={styles.noSessionTitle}>{t.counter.selectZikr}</Text>
          <Text style={styles.noSessionDesc}>{t.counter.selectZikrDesc}</Text>
          <TouchableOpacity style={styles.goBtn} onPress={() => router.push("/")}>
            <Text style={styles.goBtnText}>{t.tabs.azkar}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CircularProgress
        size={240}
        progress={progress}
        strokeWidth={12}
        color={currentSession.isComplete ? colors.accent : colors.primary}
        backgroundColor={colors.muted}
      >
        <View style={styles.progressContainer}>
          <Text style={styles.countLabel}>{currentSession.count}</Text>
          <Text style={styles.targetLabel}>/ {currentSession.targetCount}</Text>
        </View>
      </CircularProgress>

      <Text style={styles.zikrText}>{activeZikr.textAr}</Text>

      <View style={styles.statusRow}>
        {currentSession.isComplete && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{t.counter.complete}</Text>
          </View>
        )}
      </View>

      <TouchableOpacity
        style={styles.continueBtn}
        onPress={() => router.push("/counter-screen")}
        testID="open-counter-btn"
      >
        <Text style={styles.continueBtnText}>
          {currentSession.isComplete ? t.counter.startAgain : t.counter.focusMode}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
