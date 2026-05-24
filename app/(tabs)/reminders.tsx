import React, { useEffect, useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppColors } from "@/hooks/useAppColors";
import { useTextSize } from "@/hooks/useTextSize";
import { useTranslation } from "@/hooks/useTranslation";
import { useApp, type CustomReminder } from "@/context/AppContext";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

type PermStatus = "unknown" | "granted" | "denied" | "undetermined";

async function scheduleReminders(
  morningEnabled: boolean,
  morningTime: string,
  eveningEnabled: boolean,
  eveningTime: string,
  customReminders: CustomReminder[],
  isArabic: boolean
) {
  if (Platform.OS === "web") return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const schedule = async (hour: number, minute: number, body: string) => {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: isArabic ? "ذكرلي" : "Zikrly",
          body,
          sound: true,
        },
        trigger: { hour, minute, repeats: true } as any,
      });
    };
    if (morningEnabled) {
      const [h, m] = morningTime.split(":").map(Number);
      await schedule(h, m, isArabic ? "وقت الذكر الصباحي" : "Start your morning with remembrance");
    }
    if (eveningEnabled) {
      const [h, m] = eveningTime.split(":").map(Number);
      await schedule(h, m, isArabic ? "وقت الذكر المسائي" : "End your day with remembrance");
    }
    for (const r of customReminders) {
      if (!r.enabled) continue;
      const [h, m] = r.time.split(":").map(Number);
      await schedule(h, m, isArabic ? r.labelAr : r.labelEn);
    }
  } catch {}
}

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export default function RemindersScreen() {
  const colors = useAppColors();
  const scale = useTextSize();
  const { t, isRTL, lang } = useTranslation();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useApp();
  const [permStatus, setPermStatus] = useState<PermStatus>("unknown");
  const [canAskAgain, setCanAskAgain] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formTime, setFormTime] = useState("09:00");
  const [formLabelAr, setFormLabelAr] = useState("");
  const [formLabelEn, setFormLabelEn] = useState("");
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  useEffect(() => {
    if (Platform.OS === "web") {
      setPermStatus("granted");
      return;
    }
    Notifications.getPermissionsAsync().then((perm) => {
      setPermStatus(perm.granted ? "granted" : perm.status as PermStatus);
      setCanAskAgain(perm.canAskAgain);
    });
  }, []);

  const requestPermission = async () => {
    if (Platform.OS === "web") return;
    const perm = await Notifications.requestPermissionsAsync();
    setPermStatus(perm.granted ? "granted" : "denied");
    setCanAskAgain(perm.canAskAgain);
    if (perm.granted) {
      await scheduleReminders(
        settings.morningReminder,
        settings.morningTime,
        settings.eveningReminder,
        settings.eveningTime,
        settings.customReminders,
        lang === "ar"
      );
    }
  };

  const openSystemSettings = () => {
    try {
      if (Platform.OS !== "web") Linking.openSettings();
    } catch {}
  };

  const toggleMorning = async (val: boolean) => {
    await updateSettings({ morningReminder: val });
    if (permStatus === "granted") {
      await scheduleReminders(val, settings.morningTime, settings.eveningReminder, settings.eveningTime, settings.customReminders, lang === "ar");
    }
  };

  const toggleEvening = async (val: boolean) => {
    await updateSettings({ eveningReminder: val });
    if (permStatus === "granted") {
      await scheduleReminders(settings.morningReminder, settings.morningTime, val, settings.eveningTime, settings.customReminders, lang === "ar");
    }
  };

  const toggleCustom = async (id: string, enabled: boolean) => {
    const updated = settings.customReminders.map((r) =>
      r.id === id ? { ...r, enabled } : r
    );
    await updateSettings({ customReminders: updated });
    if (permStatus === "granted") {
      await scheduleReminders(settings.morningReminder, settings.morningTime, settings.eveningReminder, settings.eveningTime, updated, lang === "ar");
    }
  };

  const deleteCustom = async (id: string) => {
    const updated = settings.customReminders.filter((r) => r.id !== id);
    await updateSettings({ customReminders: updated });
    if (permStatus === "granted") {
      await scheduleReminders(settings.morningReminder, settings.morningTime, settings.eveningReminder, settings.eveningTime, updated, lang === "ar");
    }
  };

  const saveCustomReminder = async () => {
    if (!formTime.trim()) return;
    const r: CustomReminder = {
      id: generateId(),
      time: formTime,
      labelAr: formLabelAr || "وقت الذكر",
      labelEn: formLabelEn || "Time for Zikr",
      enabled: true,
    };
    const updated = [...settings.customReminders, r];
    await updateSettings({ customReminders: updated });
    if (permStatus === "granted") {
      await scheduleReminders(settings.morningReminder, settings.morningTime, settings.eveningReminder, settings.eveningTime, updated, lang === "ar");
    }
    setShowAddModal(false);
    setFormTime("09:00");
    setFormLabelAr("");
    setFormLabelEn("");
  };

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
    permBanner: {
      marginHorizontal: 16,
      marginBottom: 12,
      backgroundColor: colors.muted,
      borderRadius: colors.radius,
      padding: 16,
      gap: 8,
    },
    permTitle: {
      fontSize: scale(15),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
      textAlign: isRTL ? "right" : "left",
    },
    permDesc: {
      fontSize: scale(13),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      textAlign: isRTL ? "right" : "left",
    },
    permBtn: {
      backgroundColor: colors.primary,
      borderRadius: colors.radius,
      paddingVertical: 10,
      paddingHorizontal: 20,
      alignSelf: isRTL ? "flex-end" : "flex-start",
      marginTop: 4,
    },
    permBtnText: {
      fontSize: scale(14),
      fontFamily: "Cairo_700Bold",
      color: colors.primaryForeground,
    },
    section: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      marginHorizontal: 16,
      marginBottom: 12,
      overflow: "hidden",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    sectionLabel: {
      fontSize: scale(12),
      fontFamily: "Cairo_600SemiBold",
      color: colors.mutedForeground,
      marginHorizontal: 16,
      marginBottom: 6,
      marginTop: 16,
      textAlign: isRTL ? "right" : "left",
    },
    row: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: 16,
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
      fontFamily: "Cairo_600SemiBold",
      color: colors.foreground,
    },
    rowSub: {
      fontSize: scale(12),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      marginTop: 1,
    },
    addBtn: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      gap: 8,
      padding: 16,
    },
    addBtnText: {
      fontSize: scale(14),
      fontFamily: "Cairo_600SemiBold",
      color: colors.primary,
    },
    deleteBtn: { padding: 6 },
    bottom: { height: Platform.OS === "web" ? 100 : insets.bottom + 80 },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.45)",
      justifyContent: "flex-end",
    },
    modalContent: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 24,
      paddingBottom: insets.bottom + 24,
    },
    modalTitle: {
      fontSize: scale(20),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
      marginBottom: 20,
      textAlign: isRTL ? "right" : "left",
    },
    label: {
      fontSize: scale(13),
      fontFamily: "Cairo_600SemiBold",
      color: colors.mutedForeground,
      marginBottom: 6,
      textAlign: isRTL ? "right" : "left",
    },
    input: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 12,
      fontSize: scale(15),
      fontFamily: "Cairo_400Regular",
      color: colors.foreground,
      marginBottom: 14,
      textAlign: isRTL ? "right" : "left",
    },
    btnRow: {
      flexDirection: isRTL ? "row-reverse" : "row",
      gap: 12,
      marginTop: 4,
    },
    btn: { flex: 1, paddingVertical: 14, borderRadius: colors.radius, alignItems: "center" },
    btnPrimary: { backgroundColor: colors.primary },
    btnSecondary: { backgroundColor: colors.secondary },
    btnText: { fontSize: scale(15), fontFamily: "Cairo_700Bold", color: colors.primaryForeground },
    btnSecText: { fontSize: scale(15), fontFamily: "Cairo_700Bold", color: colors.primary },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>{t.tabs.reminders}</Text>
        </View>

        {permStatus !== "granted" && Platform.OS !== "web" && (
          <View style={styles.permBanner}>
            <Text style={styles.permTitle}>{t.reminders.noPermission}</Text>
            <Text style={styles.permDesc}>{t.reminders.noPermissionDesc}</Text>
            <TouchableOpacity
              style={styles.permBtn}
              onPress={canAskAgain ? requestPermission : openSystemSettings}
            >
              <Text style={styles.permBtnText}>
                {canAskAgain ? t.reminders.enableNotifications : t.reminders.openSettings}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.sectionLabel}>{t.reminders.morning}</Text>
        <View style={styles.section}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Ionicons name="sunny-outline" size={22} color={colors.accent} />
              <View>
                <Text style={styles.rowText}>{t.reminders.morning}</Text>
                <Text style={styles.rowSub}>{settings.morningTime}</Text>
              </View>
            </View>
            <Switch
              value={settings.morningReminder}
              onValueChange={toggleMorning}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.primaryForeground}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>{t.reminders.evening}</Text>
        <View style={styles.section}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Ionicons name="moon-outline" size={22} color={colors.primary} />
              <View>
                <Text style={styles.rowText}>{t.reminders.evening}</Text>
                <Text style={styles.rowSub}>{settings.eveningTime}</Text>
              </View>
            </View>
            <Switch
              value={settings.eveningReminder}
              onValueChange={toggleEvening}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.primaryForeground}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>{t.reminders.custom}</Text>
        <View style={styles.section}>
          {settings.customReminders.map((r, i) => (
            <View key={r.id} style={[styles.row, i > 0 && styles.rowBorder]}>
              <View style={styles.rowLeft}>
                <Ionicons name="alarm-outline" size={20} color={colors.mutedForeground} />
                <View>
                  <Text style={styles.rowText}>{lang === "ar" ? r.labelAr : r.labelEn}</Text>
                  <Text style={styles.rowSub}>{r.time}</Text>
                </View>
              </View>
              <View style={{ flexDirection: isRTL ? "row-reverse" : "row", alignItems: "center", gap: 8 }}>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteCustom(r.id)}>
                  <Ionicons name="trash-outline" size={16} color={colors.destructive} />
                </TouchableOpacity>
                <Switch
                  value={r.enabled}
                  onValueChange={(val) => toggleCustom(r.id, val)}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor={colors.primaryForeground}
                />
              </View>
            </View>
          ))}
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddModal(true)}>
            <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
            <Text style={styles.addBtnText}>{t.reminders.addReminder}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottom} />
      </ScrollView>

      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        onRequestClose={() => { Keyboard.dismiss(); setShowAddModal(false); }}
      >
        <TouchableWithoutFeedback onPress={() => { Keyboard.dismiss(); setShowAddModal(false); }}>
          <View style={styles.modalOverlay}>
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : undefined}
              style={{ width: "100%" }}
            >
              <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>{t.reminders.addReminder}</Text>
                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    bounces={false}
                  >
                    <Text style={styles.label}>{t.reminders.time} (HH:MM)</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="09:00"
                      placeholderTextColor={colors.mutedForeground}
                      value={formTime}
                      onChangeText={setFormTime}
                      keyboardType="numbers-and-punctuation"
                      returnKeyType="next"
                    />
                    <Text style={styles.label}>{t.reminders.label} (AR)</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="وقت الذكر"
                      placeholderTextColor={colors.mutedForeground}
                      value={formLabelAr}
                      onChangeText={setFormLabelAr}
                      returnKeyType="next"
                    />
                    <Text style={styles.label}>{t.reminders.label} (EN)</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Time for Zikr"
                      placeholderTextColor={colors.mutedForeground}
                      value={formLabelEn}
                      onChangeText={setFormLabelEn}
                      returnKeyType="done"
                      onSubmitEditing={Keyboard.dismiss}
                    />
                  </ScrollView>
                  <View style={styles.btnRow}>
                    <TouchableOpacity
                      style={[styles.btn, styles.btnSecondary]}
                      onPress={() => { Keyboard.dismiss(); setShowAddModal(false); }}
                    >
                      <Text style={styles.btnSecText}>{t.reminders.cancel}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.btn, styles.btnPrimary]}
                      onPress={saveCustomReminder}
                    >
                      <Text style={styles.btnText}>{t.reminders.save}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}
