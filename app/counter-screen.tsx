import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as KeepAwake from "expo-keep-awake";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppColors } from "@/hooks/useAppColors";
import { useTextSize } from "@/hooks/useTextSize";
import { useTranslation } from "@/hooks/useTranslation";
import { useApp } from "@/context/AppContext";
import { useZikr } from "@/context/ZikrContext";
import { CircularProgress } from "@/components/CircularProgress";

const nativeDriver = Platform.OS !== "web";

export default function CounterScreen() {
  const colors = useAppColors();
  const scale = useTextSize();
  const { t, isRTL } = useTranslation();
  const insets = useSafeAreaInsets();
  const { settings } = useApp();
  const {
    currentSession,
    activeZikr,
    increment,
    resetSession,
    completeSession,
    startSession,
  } = useZikr();

  const [autoMode, setAutoMode] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const autoRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const completionOpacity = useRef(new Animated.Value(0)).current;

  const progress = currentSession
    ? currentSession.count / Math.max(currentSession.targetCount, 1)
    : 0;

  const isComplete = currentSession?.isComplete ?? false;

  // Keep screen awake while counter is open
  useEffect(() => {
    if (settings.keepAwake && Platform.OS !== "web") {
      KeepAwake.activateKeepAwakeAsync();
      return () => {
        KeepAwake.deactivateKeepAwake();
      };
    }
  }, [settings.keepAwake]);

  // Completion animation
  useEffect(() => {
    if (isComplete && settings.completionEffects) {
      Animated.sequence([
        Animated.timing(completionOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: nativeDriver,
        }),
        Animated.delay(2000),
        Animated.timing(completionOpacity, {
          toValue: 0,
          duration: 400,
          useNativeDriver: nativeDriver,
        }),
      ]).start();
    }
  }, [isComplete]);

  // Increment handler — uses functional state so increment() always reads latest
  const handleIncrement = useCallback(() => {
    if (isComplete) return;

    if (settings.haptics && Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }

    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.94,
        duration: 60,
        useNativeDriver: nativeDriver,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: nativeDriver,
      }),
    ]).start();

    // increment() uses functional setState so it always operates on latest count
    increment();
  }, [isComplete, settings.haptics, settings.completionEffects, increment, scaleAnim]);

  // Ref so auto-mode interval always calls the latest handleIncrement
  const handleIncrementRef = useRef(handleIncrement);
  handleIncrementRef.current = handleIncrement;

  // Watch count to trigger completion — avoids stale closure in handleIncrement
  useEffect(() => {
    if (!currentSession || currentSession.isComplete) return;
    if (currentSession.count >= currentSession.targetCount) {
      if (settings.haptics && Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      completeSession();
      setAutoMode(false);
    }
  }, [currentSession?.count]);

  // Auto-mode interval
  useEffect(() => {
    if (autoMode && !isComplete) {
      autoRef.current = setInterval(() => {
        handleIncrementRef.current();
      }, settings.autoModeSpeed * 1000);
    } else {
      if (autoRef.current) {
        clearInterval(autoRef.current);
        autoRef.current = null;
      }
    }
    return () => {
      if (autoRef.current) {
        clearInterval(autoRef.current);
        autoRef.current = null;
      }
    };
  }, [autoMode, isComplete, settings.autoModeSpeed]);

  const handleReset = () => {
    setAutoMode(false);
    resetSession();
    Animated.timing(completionOpacity, {
      toValue: 0,
      duration: 200,
      useNativeDriver: nativeDriver,
    }).start();
  };

  const handleStartAgain = () => {
    if (activeZikr) {
      startSession(activeZikr, activeZikr.defaultTarget);
      setAutoMode(false);
      completionOpacity.setValue(0);
    }
  };

  if (!currentSession || !activeZikr) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ position: "absolute", top: insets.top + 10, left: 16 }}
        >
          <Ionicons name="chevron-down" size={28} color={colors.foreground} />
        </TouchableOpacity>
        <Text
          style={{
            fontFamily: "Cairo_600SemiBold",
            color: colors.mutedForeground,
            fontSize: 16,
          }}
        >
          {t.counter.selectZikr}
        </Text>
      </View>
    );
  }

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const btmPad = Platform.OS === "web" ? 34 : insets.bottom;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    topBar: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingTop: topPad + 8,
      paddingHorizontal: 16,
      paddingBottom: 8,
    },
    topBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.muted,
    },
    topBtnRow: {
      flexDirection: isRTL ? "row-reverse" : "row",
      gap: 8,
    },
    zikrTextContainer: {
      paddingHorizontal: 32,
      paddingVertical: 16,
      alignItems: "center",
    },
    zikrText: {
      fontSize: scale(26),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
      textAlign: "center",
      lineHeight: scale(44),
      writingDirection: "rtl",
    },
    translitText: {
      fontSize: scale(13),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
      marginTop: 4,
    },
    progressArea: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    countInner: {
      alignItems: "center",
    },
    countNum: {
      fontSize: scale(56),
      fontFamily: "Cairo_900Black",
      color: isComplete ? colors.accent : colors.foreground,
    },
    countTarget: {
      fontSize: scale(16),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
    },
    tapBtn: {
      width: 110,
      height: 110,
      borderRadius: 55,
      backgroundColor: isComplete ? colors.accent : colors.primary,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 28,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.2,
      shadowRadius: 12,
      elevation: 8,
    },
    completionMsg: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      alignItems: "center",
      paddingBottom: 24,
    },
    completionText: {
      fontSize: scale(18),
      fontFamily: "Cairo_700Bold",
      color: colors.accent,
      textAlign: "center",
    },
    bottomControls: {
      paddingHorizontal: 24,
      paddingBottom: btmPad + 20,
      gap: 12,
    },
    controlRow: {
      flexDirection: isRTL ? "row-reverse" : "row",
      gap: 10,
    },
    ctrlBtn: {
      flex: 1,
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingVertical: 12,
      borderRadius: colors.radius,
      backgroundColor: colors.secondary,
    },
    ctrlBtnActive: {
      backgroundColor: colors.primary,
    },
    ctrlText: {
      fontSize: scale(14),
      fontFamily: "Cairo_600SemiBold",
      color: colors.primary,
    },
    ctrlTextActive: {
      color: colors.primaryForeground,
    },
    fullTapArea: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
    },
    focusTapBtn: {
      width: 180,
      height: 180,
      borderRadius: 90,
      backgroundColor: isComplete ? colors.accent : colors.primary,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 20,
      elevation: 12,
    },
    focusCount: {
      fontSize: scale(64),
      fontFamily: "Cairo_900Black",
      color: colors.primaryForeground,
    },
    focusExit: {
      position: "absolute",
      top: topPad + 10,
      right: 16,
      backgroundColor: "rgba(0,0,0,0.2)",
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    focusExitText: {
      fontSize: scale(13),
      fontFamily: "Cairo_600SemiBold",
      color: "#fff",
    },
  });

  if (focusMode) {
    return (
      <TouchableOpacity
        style={styles.fullTapArea}
        onPress={handleIncrement}
        activeOpacity={1}
      >
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <View style={styles.focusTapBtn}>
            <Text style={styles.focusCount}>{currentSession.count}</Text>
          </View>
        </Animated.View>
        <TouchableOpacity
          style={styles.focusExit}
          onPress={() => setFocusMode(false)}
        >
          <Text style={styles.focusExitText}>{t.counter.focusMode}</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.topBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-down" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.topBtnRow}>
          <TouchableOpacity
            style={[styles.topBtn]}
            onPress={() => setFocusMode(true)}
          >
            <Ionicons
              name="expand-outline"
              size={18}
              color={colors.foreground}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        bounces={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.zikrTextContainer}>
          <Text style={styles.zikrText}>{activeZikr.textAr}</Text>
          <Text style={styles.translitText}>{activeZikr.transliterationEn}</Text>
        </View>

        <View style={styles.progressArea}>
        <CircularProgress
          size={220}
          progress={progress}
          strokeWidth={12}
          color={isComplete ? colors.accent : colors.primary}
          backgroundColor={colors.muted}
        >
          <View style={styles.countInner}>
            <Text style={styles.countNum}>{currentSession.count}</Text>
            <Text style={styles.countTarget}>
              / {currentSession.targetCount}
            </Text>
          </View>
        </CircularProgress>

        {!isComplete && (
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity
              style={styles.tapBtn}
              onPress={handleIncrement}
              activeOpacity={0.8}
              testID="increment-btn"
            >
              <Ionicons
                name="add"
                size={40}
                color={colors.primaryForeground}
              />
            </TouchableOpacity>
          </Animated.View>
        )}

        {isComplete && (
          <Animated.View
            style={[styles.completionMsg, { opacity: completionOpacity }]}
          >
            <Text style={styles.completionText}>
              {t.counter.completionMessage}
            </Text>
          </Animated.View>
        )}
      </View>
      </ScrollView>

      <View style={styles.bottomControls}>
        <View style={styles.controlRow}>
          <TouchableOpacity
            style={[styles.ctrlBtn, autoMode && styles.ctrlBtnActive]}
            onPress={() => setAutoMode((v) => !v)}
          >
            <Ionicons
              name={
                autoMode ? "pause-circle-outline" : "play-circle-outline"
              }
              size={18}
              color={autoMode ? colors.primaryForeground : colors.primary}
            />
            <Text style={[styles.ctrlText, autoMode && styles.ctrlTextActive]}>
              {t.counter.autoMode}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.ctrlBtn} onPress={handleReset}>
            <Ionicons name="refresh-outline" size={18} color={colors.primary} />
            <Text style={styles.ctrlText}>{t.counter.reset}</Text>
          </TouchableOpacity>
          {isComplete && (
            <TouchableOpacity
              style={[styles.ctrlBtn, styles.ctrlBtnActive]}
              onPress={handleStartAgain}
            >
              <Ionicons
                name="repeat-outline"
                size={18}
                color={colors.primaryForeground}
              />
              <Text style={[styles.ctrlText, styles.ctrlTextActive]}>
                {t.counter.startAgain}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}
