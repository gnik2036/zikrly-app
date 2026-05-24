import React, { useState } from "react";
import {
  Alert,
  Linking,
  Modal,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PRIVACY_POLICY_URL, TERMS_URL } from "@/constants/legal";
import { useAppColors } from "@/hooks/useAppColors";
import { useTextSize } from "@/hooks/useTextSize";
import { useTranslation } from "@/hooks/useTranslation";
import { useApp } from "@/context/AppContext";
import { useZikr } from "@/context/ZikrContext";

// ---------------------------------------------------------------------------
// Custom confirmation modal — avoids nested Alert.alert() which is unreliable
// on iOS (second alert gets swallowed while first dismiss animation plays).
// ---------------------------------------------------------------------------
type ConfirmStep = "stats" | "all-step1" | "all-step2" | "import" | null;

interface ConfirmModalProps {
  step: ConfirmStep;
  importText: string;
  importError: boolean;
  onImportChange: (v: string) => void;
  onClose: () => void;
  onConfirmStats: () => void;
  onConfirmAllStep1: () => void;
  onConfirmAllStep2: () => void;
  onConfirmImport: () => void;
}

function ConfirmModal({
  step,
  importText,
  importError,
  onImportChange,
  onClose,
  onConfirmStats,
  onConfirmAllStep1,
  onConfirmAllStep2,
  onConfirmImport,
}: ConfirmModalProps) {
  const colors = useAppColors();
  const scale = useTextSize();
  const { t, isRTL } = useTranslation();
  const insets = useSafeAreaInsets();

  const s = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "flex-end",
    },
    sheet: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 24,
      paddingBottom: Math.max(insets.bottom, 16) + 16,
      gap: 16,
    },
    title: {
      fontSize: scale(18),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
      textAlign: isRTL ? "right" : "left",
    },
    body: {
      fontSize: scale(14),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      textAlign: isRTL ? "right" : "left",
      lineHeight: scale(22),
    },
    btnRow: {
      flexDirection: isRTL ? "row-reverse" : "row",
      gap: 12,
    },
    btn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: colors.radius,
      alignItems: "center",
    },
    btnCancel: { backgroundColor: colors.secondary },
    btnDestructive: { backgroundColor: colors.destructive },
    btnPrimary: { backgroundColor: colors.primary },
    cancelText: {
      fontSize: scale(15),
      fontFamily: "Cairo_700Bold",
      color: colors.primary,
    },
    destructiveText: {
      fontSize: scale(15),
      fontFamily: "Cairo_700Bold",
      color: "#fff",
    },
    primaryText: {
      fontSize: scale(15),
      fontFamily: "Cairo_700Bold",
      color: colors.primaryForeground,
    },
    importInput: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 12,
      minHeight: 100,
      fontSize: 12,
      fontFamily: "Cairo_400Regular",
      color: colors.foreground,
      textAlignVertical: "top",
    },
    importErrorText: {
      fontSize: scale(12),
      fontFamily: "Cairo_400Regular",
      color: colors.destructive,
      textAlign: isRTL ? "right" : "left",
    },
    stepBadge: {
      fontSize: 12,
      fontFamily: "Cairo_600SemiBold",
      color: colors.destructive,
      textAlign: isRTL ? "right" : "left",
      marginBottom: -8,
    },
  });

  let title = "";
  let body = "";

  if (step === "stats") {
    title = t.settings.resetStats;
    body = t.settings.resetStatsConfirm;
  } else if (step === "all-step1") {
    title = t.settings.resetAllData;
    body = t.settings.resetAllDataConfirm;
  } else if (step === "all-step2") {
    title = t.settings.resetAllData;
    body = t.settings.resetConfirm;
  } else if (step === "import") {
    title = t.settings.importBackup;
  }

  return (
    <Modal
      visible={step !== null}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableOpacity
        style={s.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity activeOpacity={1} onPress={() => {}}>
          <View style={s.sheet}>
            {step === "all-step2" && (
              <Text style={s.stepBadge}>
                {isRTL ? "تأكيد نهائي" : "Final confirmation"}
              </Text>
            )}
            <Text style={s.title}>{title}</Text>

            {step === "import" ? (
              <>
                <TextInput
                  style={s.importInput}
                  placeholder={t.settings.pasteBackup}
                  placeholderTextColor={colors.mutedForeground}
                  value={importText}
                  onChangeText={(v) => { onImportChange(v); }}
                  multiline
                />
                {importError && (
                  <Text style={s.importErrorText}>
                    {isRTL
                      ? "ملف النسخة الاحتياطية غير صالح. تأكد من نسخ البيانات كاملة."
                      : "Invalid backup file. Make sure you copied the full export."}
                  </Text>
                )}
                <View style={s.btnRow}>
                  <TouchableOpacity
                    style={[s.btn, s.btnCancel]}
                    onPress={onClose}
                  >
                    <Text style={s.cancelText}>{t.settings.cancel}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.btn, s.btnPrimary]}
                    onPress={onConfirmImport}
                  >
                    <Text style={s.primaryText}>{t.settings.import}</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <Text style={s.body}>{body}</Text>
                <View style={s.btnRow}>
                  <TouchableOpacity
                    style={[s.btn, s.btnCancel]}
                    onPress={onClose}
                  >
                    <Text style={s.cancelText}>{t.settings.cancel}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.btn, s.btnDestructive]}
                    onPress={
                      step === "stats"
                        ? onConfirmStats
                        : step === "all-step1"
                        ? onConfirmAllStep1
                        : onConfirmAllStep2
                    }
                  >
                    <Text style={s.destructiveText}>{t.settings.reset}</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Main settings screen
// ---------------------------------------------------------------------------
export default function SettingsScreen() {
  const colors = useAppColors();
  const scale = useTextSize();
  const { t, isRTL } = useTranslation();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useApp();
  const { resetStats, resetAllData, exportData, importData } = useZikr();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [confirmStep, setConfirmStep] = useState<ConfirmStep>(null);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState(false);

  // ---- handlers ----

  const handleExport = async () => {
    const data = exportData();
    try {
      await Share.share({ message: data, title: "Zikrly Backup" });
    } catch {}
  };

  const handleConfirmStats = async () => {
    setConfirmStep(null);
    setTimeout(async () => {
      await resetStats();
    }, 50);
  };

  const handleConfirmAllStep1 = () => {
    setConfirmStep("all-step2");
  };

  const handleConfirmAllStep2 = async () => {
    setConfirmStep(null);
    setTimeout(async () => {
      await resetAllData();
    }, 50);
  };

  const SUPPORT_EMAIL = "mohammed.hassan2036@gmail.com";
  const SUPPORT_PHONE = "01101115028";
  const SUPPORT_WHATSAPP_INTL = "201101115028";

  const handleEmailSupport = async () => {
    const url = `mailto:${SUPPORT_EMAIL}`;
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          isRTL ? "البريد الإلكتروني" : "Email Support",
          SUPPORT_EMAIL
        );
      }
    } catch {
      Alert.alert(
        isRTL ? "البريد الإلكتروني" : "Email Support",
        SUPPORT_EMAIL
      );
    }
  };

  const handlePrivacyPolicy = async () => {
    if (!PRIVACY_POLICY_URL) {
      Alert.alert("", t.settings.cannotOpen);
      return;
    }
    try {
      const canOpen = await Linking.canOpenURL(PRIVACY_POLICY_URL);
      if (canOpen) await Linking.openURL(PRIVACY_POLICY_URL);
      else Alert.alert("", t.settings.cannotOpen);
    } catch {
      Alert.alert("", t.settings.cannotOpen);
    }
  };

  const handleTerms = async () => {
    if (!TERMS_URL) {
      Alert.alert("", t.settings.cannotOpen);
      return;
    }
    try {
      const canOpen = await Linking.canOpenURL(TERMS_URL);
      if (canOpen) await Linking.openURL(TERMS_URL);
      else Alert.alert("", t.settings.cannotOpen);
    } catch {
      Alert.alert("", t.settings.cannotOpen);
    }
  };

  const handleWhatsAppSupport = async () => {
    try {
      const waUrl = `whatsapp://send?phone=${SUPPORT_WHATSAPP_INTL}`;
      const canOpenWa = await Linking.canOpenURL(waUrl);
      if (canOpenWa) {
        await Linking.openURL(waUrl);
        return;
      }
      const telUrl = `tel:${SUPPORT_PHONE}`;
      const canOpenTel = await Linking.canOpenURL(telUrl);
      if (canOpenTel) {
        await Linking.openURL(telUrl);
        return;
      }
      Alert.alert(
        isRTL ? "واتساب / الهاتف" : "WhatsApp / Phone",
        SUPPORT_PHONE
      );
    } catch {
      Alert.alert(
        isRTL ? "واتساب / الهاتف" : "WhatsApp / Phone",
        SUPPORT_PHONE
      );
    }
  };

  const handleConfirmImport = async () => {
    if (importText.length > 512_000) {
      setImportError(true);
      return;
    }
    const success = await importData(importText);
    if (success) {
      setImportError(false);
      setConfirmStep(null);
      setImportText("");
    } else {
      setImportError(true);
    }
  };

  // ---- styles ----

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: { flex: 1 },
    header: {
      paddingTop: topPad + 12,
      paddingHorizontal: 20,
      paddingBottom: 16,
    },
    title: {
      fontSize: scale(28),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
      textAlign: isRTL ? "right" : "left",
    },
    sectionLabel: {
      fontSize: scale(12),
      fontFamily: "Cairo_600SemiBold",
      color: colors.mutedForeground,
      marginHorizontal: 20,
      marginBottom: 6,
      marginTop: 4,
      textAlign: isRTL ? "right" : "left",
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    section: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      marginHorizontal: 16,
      marginBottom: 16,
      overflow: "hidden",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    row: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
    rowBorder: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    rowLeft: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      gap: 12,
      flex: 1,
    },
    rowText: {
      fontSize: scale(15),
      fontFamily: "Cairo_500Medium",
      color: colors.foreground,
      flexShrink: 1,
    },
    rowInfo: {
      flexDirection: "column",
      flexShrink: 1,
      gap: 2,
      alignItems: isRTL ? "flex-end" : "flex-start",
    },
    ltrText: {
      textAlign: "left",
      writingDirection: "ltr",
    },
    rowSubtext: {
      fontSize: scale(11),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      flexShrink: 1,
    },
    rowColumn: {
      paddingHorizontal: 16,
      paddingVertical: 14,
      gap: 10,
    },
    rowColumnHeader: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      gap: 12,
    },
    segmentGroupFull: {
      flexDirection: isRTL ? "row-reverse" : "row",
      flexWrap: "wrap",
      gap: 6,
    },
    rowDestructive: {
      fontSize: scale(15),
      fontFamily: "Cairo_500Medium",
      color: colors.destructive,
    },
    segmentGroup: {
      flexDirection: isRTL ? "row-reverse" : "row",
      gap: 6,
    },
    segment: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
      backgroundColor: colors.muted,
    },
    segmentActive: { backgroundColor: colors.primary },
    segmentText: {
      fontSize: scale(13),
      fontFamily: "Cairo_600SemiBold",
      color: colors.mutedForeground,
    },
    segmentTextActive: { color: colors.primaryForeground },
    numberControl: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      gap: 10,
    },
    numBtn: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
    },
    numText: {
      fontSize: scale(15),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
      minWidth: 36,
      textAlign: "center",
    },
    bottom: { height: Platform.OS === "web" ? 100 : insets.bottom + 80 },
    versionText: {
      fontSize: scale(12),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
      paddingBottom: 8,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>{t.tabs.settings}</Text>
        </View>

        {/* General */}
        <Text style={styles.sectionLabel}>{t.settings.general}</Text>
        <View style={styles.section}>
          <View style={styles.rowColumn}>
            <View style={styles.rowColumnHeader}>
              <Ionicons name="language-outline" size={20} color={colors.primary} />
              <Text style={styles.rowText}>{t.settings.language}</Text>
            </View>
            <View style={styles.segmentGroupFull}>
              {(["ar", "en"] as const).map((l) => (
                <TouchableOpacity
                  key={l}
                  style={[styles.segment, settings.language === l && styles.segmentActive]}
                  onPress={() => updateSettings({ language: l })}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      settings.language === l && styles.segmentTextActive,
                    ]}
                  >
                    {l === "ar" ? "عربي" : "EN"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={[styles.rowColumn, styles.rowBorder]}>
            <View style={styles.rowColumnHeader}>
              <Ionicons name="color-palette-outline" size={20} color={colors.primary} />
              <Text style={styles.rowText}>{t.settings.theme}</Text>
            </View>
            <View style={styles.segmentGroupFull}>
              {(["light", "dark", "system"] as const).map((thm) => (
                <TouchableOpacity
                  key={thm}
                  style={[styles.segment, settings.theme === thm && styles.segmentActive]}
                  onPress={() => updateSettings({ theme: thm })}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      settings.theme === thm && styles.segmentTextActive,
                    ]}
                  >
                    {thm === "light"
                      ? t.settings.light
                      : thm === "dark"
                      ? t.settings.dark
                      : t.settings.system}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={[styles.rowColumn, styles.rowBorder]}>
            <View style={styles.rowColumnHeader}>
              <Ionicons name="text-outline" size={20} color={colors.primary} />
              <Text style={styles.rowText}>{t.settings.textSize}</Text>
            </View>
            <View style={styles.segmentGroupFull}>
              {(["small", "medium", "large", "xl"] as const).map((sz) => (
                <TouchableOpacity
                  key={sz}
                  style={[styles.segment, settings.textSize === sz && styles.segmentActive]}
                  onPress={() => updateSettings({ textSize: sz })}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      settings.textSize === sz && styles.segmentTextActive,
                    ]}
                  >
                    {sz === "small"
                      ? t.settings.textSizeSmall
                      : sz === "medium"
                      ? t.settings.textSizeMedium
                      : sz === "large"
                      ? t.settings.textSizeLarge
                      : t.settings.textSizeXL}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

        </View>

        {/* Counter */}
        <Text style={styles.sectionLabel}>{t.settings.counter}</Text>
        <View style={styles.section}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Ionicons name="phone-portrait-outline" size={20} color={colors.primary} />
              <Text style={styles.rowText}>{t.settings.haptics}</Text>
            </View>
            <Switch
              value={settings.haptics}
              onValueChange={(v) => updateSettings({ haptics: v })}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.primaryForeground}
            />
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={styles.rowLeft}>
              <Ionicons name="sunny-outline" size={20} color={colors.primary} />
              <Text style={styles.rowText}>{t.settings.keepAwake}</Text>
            </View>
            <Switch
              value={settings.keepAwake}
              onValueChange={(v) => updateSettings({ keepAwake: v })}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.primaryForeground}
            />
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={styles.rowLeft}>
              <Ionicons name="sparkles-outline" size={20} color={colors.primary} />
              <Text style={styles.rowText}>{t.settings.completionEffects}</Text>
            </View>
            <Switch
              value={settings.completionEffects}
              onValueChange={(v) => updateSettings({ completionEffects: v })}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.primaryForeground}
            />
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={styles.rowLeft}>
              <Ionicons name="flag-outline" size={20} color={colors.primary} />
              <Text style={styles.rowText}>{t.settings.defaultTarget}</Text>
            </View>
            <View style={styles.numberControl}>
              <TouchableOpacity
                style={styles.numBtn}
                onPress={() =>
                  updateSettings({ defaultTarget: Math.max(1, settings.defaultTarget - 1) })
                }
              >
                <Ionicons name="remove" size={16} color={colors.primary} />
              </TouchableOpacity>
              <Text style={styles.numText}>{settings.defaultTarget}</Text>
              <TouchableOpacity
                style={styles.numBtn}
                onPress={() =>
                  updateSettings({ defaultTarget: settings.defaultTarget + 1 })
                }
              >
                <Ionicons name="add" size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={styles.rowLeft}>
              <Ionicons name="trophy-outline" size={20} color={colors.primary} />
              <Text style={styles.rowText}>{t.settings.dailyGoal}</Text>
            </View>
            <View style={styles.numberControl}>
              <TouchableOpacity
                style={styles.numBtn}
                onPress={() =>
                  updateSettings({ dailyGoal: Math.max(10, settings.dailyGoal - 10) })
                }
              >
                <Ionicons name="remove" size={16} color={colors.primary} />
              </TouchableOpacity>
              <Text style={styles.numText}>{settings.dailyGoal}</Text>
              <TouchableOpacity
                style={styles.numBtn}
                onPress={() =>
                  updateSettings({ dailyGoal: settings.dailyGoal + 10 })
                }
              >
                <Ionicons name="add" size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={styles.rowLeft}>
              <Ionicons name="timer-outline" size={20} color={colors.primary} />
              <Text style={styles.rowText}>{t.settings.autoModeSpeed}</Text>
            </View>
            <View style={styles.numberControl}>
              <TouchableOpacity
                style={styles.numBtn}
                onPress={() =>
                  updateSettings({ autoModeSpeed: Math.max(1, settings.autoModeSpeed - 1) })
                }
              >
                <Ionicons name="remove" size={16} color={colors.primary} />
              </TouchableOpacity>
              <Text style={styles.numText}>{settings.autoModeSpeed}s</Text>
              <TouchableOpacity
                style={styles.numBtn}
                onPress={() =>
                  updateSettings({ autoModeSpeed: Math.min(10, settings.autoModeSpeed + 1) })
                }
              >
                <Ionicons name="add" size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Data */}
        <Text style={styles.sectionLabel}>{t.settings.data}</Text>
        <View style={styles.section}>
          <TouchableOpacity style={styles.row} onPress={handleExport}>
            <View style={styles.rowLeft}>
              <Ionicons name="share-outline" size={20} color={colors.primary} />
              <Text style={styles.rowText}>{t.settings.exportBackup}</Text>
            </View>
            <Ionicons
              name={isRTL ? "chevron-back" : "chevron-forward"}
              size={18}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.row, styles.rowBorder]}
            onPress={() => setConfirmStep("import")}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="download-outline" size={20} color={colors.primary} />
              <Text style={styles.rowText}>{t.settings.importBackup}</Text>
            </View>
            <Ionicons
              name={isRTL ? "chevron-back" : "chevron-forward"}
              size={18}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>

          {/* Reset Statistics — keeps azkar list intact */}
          <TouchableOpacity
            style={[styles.row, styles.rowBorder]}
            onPress={() => setConfirmStep("stats")}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="stats-chart-outline" size={20} color={colors.destructive} />
              <Text style={styles.rowDestructive}>{t.settings.resetStats}</Text>
            </View>
          </TouchableOpacity>

          {/* Reset All Data — wipes everything */}
          <TouchableOpacity
            style={[styles.row, styles.rowBorder]}
            onPress={() => setConfirmStep("all-step1")}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="trash-outline" size={20} color={colors.destructive} />
              <Text style={styles.rowDestructive}>{t.settings.resetAllData}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Support */}
        <Text style={styles.sectionLabel}>{t.settings.support}</Text>
        <View style={styles.section}>
          <TouchableOpacity style={styles.row} onPress={handleEmailSupport}>
            <View style={styles.rowLeft}>
              <Ionicons name="mail-outline" size={20} color={colors.primary} />
              <View style={styles.rowInfo}>
                <Text style={styles.rowText}>{t.settings.contactEmail}</Text>
                <Text
                  style={[styles.rowSubtext, styles.ltrText]}
                  numberOfLines={1}
                >
                  mohammed.hassan2036@gmail.com
                </Text>
              </View>
            </View>
            <Ionicons
              name={isRTL ? "chevron-back" : "chevron-forward"}
              size={18}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.row, styles.rowBorder]}
            onPress={handleWhatsAppSupport}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="logo-whatsapp" size={20} color={colors.primary} />
              <View style={styles.rowInfo}>
                <Text style={styles.rowText}>{t.settings.contactWhatsApp}</Text>
                <Text style={[styles.rowSubtext, styles.ltrText]}>
                  +20 110 111 5028
                </Text>
              </View>
            </View>
            <Ionicons
              name={isRTL ? "chevron-back" : "chevron-forward"}
              size={18}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.row, styles.rowBorder]}
            onPress={handlePrivacyPolicy}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
              <View style={styles.rowInfo}>
                <Text style={styles.rowText}>{t.settings.privacyPolicy}</Text>
              </View>
            </View>
            <Ionicons
              name={isRTL ? "chevron-back" : "chevron-forward"}
              size={18}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.row, styles.rowBorder]}
            onPress={handleTerms}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="document-text-outline" size={20} color={colors.primary} />
              <View style={styles.rowInfo}>
                <Text style={styles.rowText}>{t.settings.termsAndConditions}</Text>
              </View>
            </View>
            <Ionicons
              name={isRTL ? "chevron-back" : "chevron-forward"}
              size={18}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>{t.settings.version}</Text>
        <View style={styles.bottom} />
      </ScrollView>

      {/* Single shared confirmation modal — no nested Alerts */}
      <ConfirmModal
        step={confirmStep}
        importText={importText}
        importError={importError}
        onImportChange={(v) => { setImportText(v); setImportError(false); }}
        onClose={() => {
          setConfirmStep(null);
          setImportText("");
          setImportError(false);
        }}
        onConfirmStats={handleConfirmStats}
        onConfirmAllStep1={handleConfirmAllStep1}
        onConfirmAllStep2={handleConfirmAllStep2}
        onConfirmImport={handleConfirmImport}
      />
    </View>
  );
}
