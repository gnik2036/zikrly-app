import React, { useRef, useState } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppColors } from "@/hooks/useAppColors";
import { useTextSize } from "@/hooks/useTextSize";
import { useApp } from "@/context/AppContext";

export default function OnboardingScreen() {
  const colors = useAppColors();
  const scale = useTextSize();
  const insets = useSafeAreaInsets();
  const { updateSettings } = useApp();
  const [step, setStep] = useState(0);
  const [selectedLang, setSelectedLang] = useState<"ar" | "en">("ar");
  const [selectedTheme, setSelectedTheme] = useState<"light" | "dark" | "system">("system");
  const [dailyGoal, setDailyGoal] = useState(100);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const isAr = selectedLang === "ar";
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const btmPad = Platform.OS === "web" ? 34 : insets.bottom;

  const goNext = () => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
    ]).start();
    setStep((s) => s + 1);
  };

  const finish = async () => {
    await updateSettings({
      language: selectedLang,
      theme: selectedTheme,
      dailyGoal,
      onboardingComplete: true,
    });
    router.replace("/");
  };

  const handleNotificationStep = async (enable: boolean) => {
    if (enable && Platform.OS !== "web") {
      try {
        await Notifications.requestPermissionsAsync();
      } catch {}
    }
    await finish();
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingTop: topPad,
      paddingBottom: btmPad + 24,
    },
    content: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 32,
    },
    appIcon: {
      width: 80,
      height: 80,
      borderRadius: 22,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 24,
    },
    title: {
      fontSize: scale(30),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
      textAlign: "center",
      marginBottom: 10,
    },
    subtitle: {
      fontSize: scale(16),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
      lineHeight: scale(26),
      marginBottom: 40,
    },
    optionRow: {
      flexDirection: "row",
      gap: 12,
      flexWrap: "wrap",
      justifyContent: "center",
      marginBottom: 32,
    },
    option: {
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderRadius: colors.radius,
      backgroundColor: colors.card,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: "center",
      minWidth: 100,
    },
    optionActive: {
      borderColor: colors.primary,
      backgroundColor: colors.secondary,
    },
    optionText: {
      fontSize: scale(16),
      fontFamily: "Cairo_700Bold",
      color: colors.mutedForeground,
    },
    optionTextActive: {
      color: colors.primary,
    },
    goalRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 20,
      marginBottom: 32,
    },
    goalBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
    },
    goalNum: {
      fontSize: scale(36),
      fontFamily: "Cairo_900Black",
      color: colors.foreground,
      minWidth: 80,
      textAlign: "center",
    },
    dots: {
      flexDirection: "row",
      gap: 8,
      marginBottom: 32,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.border,
    },
    dotActive: {
      backgroundColor: colors.primary,
      width: 20,
    },
    btnRow: {
      paddingHorizontal: 32,
      gap: 10,
    },
    primaryBtn: {
      backgroundColor: colors.primary,
      paddingVertical: 16,
      borderRadius: colors.radius,
      alignItems: "center",
    },
    primaryBtnText: {
      fontSize: scale(17),
      fontFamily: "Cairo_700Bold",
      color: colors.primaryForeground,
    },
    skipBtn: {
      paddingVertical: 10,
      alignItems: "center",
    },
    skipText: {
      fontSize: scale(15),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
    },
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[{ flex: 1 }, { opacity: fadeAnim }]}>
        {step === 0 && (
          <>
            <View style={styles.content}>
              <View style={styles.appIcon}>
                <Ionicons name="leaf" size={38} color={colors.primaryForeground} />
              </View>
              <Text style={styles.title}>{isAr ? "مرحباً بك في ذكرلي" : "Welcome to Zikrly"}</Text>
              <Text style={styles.subtitle}>
                {isAr ? "تطبيقك للأذكار اليومية والتسبيح" : "Your daily dhikr and tasbeeh companion"}
              </Text>
              <View style={styles.dots}>
                {[0, 1, 2, 3].map((i) => (
                  <View key={i} style={[styles.dot, step === i && styles.dotActive]} />
                ))}
              </View>
            </View>
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.primaryBtn} onPress={goNext}>
                <Text style={styles.primaryBtnText}>{isAr ? "التالي" : "Next"}</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {step === 1 && (
          <>
            <View style={styles.content}>
              <Ionicons name="language-outline" size={52} color={colors.primary} style={{ marginBottom: 20 }} />
              <Text style={styles.title}>{isAr ? "اختر لغتك" : "Choose your language"}</Text>
              <Text style={styles.subtitle}>{isAr ? "" : ""}</Text>
              <View style={styles.optionRow}>
                {(["ar", "en"] as const).map((l) => (
                  <TouchableOpacity
                    key={l}
                    style={[styles.option, selectedLang === l && styles.optionActive]}
                    onPress={() => setSelectedLang(l)}
                  >
                    <Text style={[styles.optionText, selectedLang === l && styles.optionTextActive]}>
                      {l === "ar" ? "العربية" : "English"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.dots}>
                {[0, 1, 2, 3].map((i) => (
                  <View key={i} style={[styles.dot, step === i && styles.dotActive]} />
                ))}
              </View>
            </View>
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.primaryBtn} onPress={goNext}>
                <Text style={styles.primaryBtnText}>{isAr ? "التالي" : "Next"}</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {step === 2 && (
          <>
            <View style={styles.content}>
              <Ionicons name="color-palette-outline" size={52} color={colors.primary} style={{ marginBottom: 20 }} />
              <Text style={styles.title}>{isAr ? "اختر المظهر" : "Choose theme"}</Text>
              <View style={styles.optionRow}>
                {(["light", "dark", "system"] as const).map((thm) => (
                  <TouchableOpacity
                    key={thm}
                    style={[styles.option, selectedTheme === thm && styles.optionActive]}
                    onPress={() => setSelectedTheme(thm)}
                  >
                    <Ionicons
                      name={thm === "light" ? "sunny" : thm === "dark" ? "moon" : "phone-portrait"}
                      size={22}
                      color={selectedTheme === thm ? colors.primary : colors.mutedForeground}
                    />
                    <Text style={[styles.optionText, selectedTheme === thm && styles.optionTextActive, { marginTop: 6 }]}>
                      {thm === "light" ? (isAr ? "فاتح" : "Light") : thm === "dark" ? (isAr ? "داكن" : "Dark") : (isAr ? "تلقائي" : "Auto")}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.dots}>
                {[0, 1, 2, 3].map((i) => (
                  <View key={i} style={[styles.dot, step === i && styles.dotActive]} />
                ))}
              </View>
            </View>
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.primaryBtn} onPress={goNext}>
                <Text style={styles.primaryBtnText}>{isAr ? "التالي" : "Next"}</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {step === 3 && (
          <>
            <View style={styles.content}>
              <Ionicons name="notifications-outline" size={52} color={colors.primary} style={{ marginBottom: 20 }} />
              <Text style={styles.title}>{isAr ? "تفعيل التذكيرات" : "Enable Reminders"}</Text>
              <Text style={styles.subtitle}>
                {isAr ? "نذكّرك بأذكارك اليومية" : "Get reminded for your daily azkar"}
              </Text>
              <View style={styles.dots}>
                {[0, 1, 2, 3].map((i) => (
                  <View key={i} style={[styles.dot, step === i && styles.dotActive]} />
                ))}
              </View>
            </View>
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.primaryBtn} onPress={() => handleNotificationStep(true)}>
                <Text style={styles.primaryBtnText}>{isAr ? "تفعيل" : "Enable"}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.skipBtn} onPress={() => handleNotificationStep(false)}>
                <Text style={styles.skipText}>{isAr ? "تخطي" : "Skip"}</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </Animated.View>
    </View>
  );
}
