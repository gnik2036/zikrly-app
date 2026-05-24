import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppColors } from "@/hooks/useAppColors";
import { useTextSize } from "@/hooks/useTextSize";
import { useTranslation } from "@/hooks/useTranslation";
import { useApp } from "@/context/AppContext";
import { useZikr } from "@/context/ZikrContext";
import { ZikrCard } from "@/components/ZikrCard";
import type { Zikr } from "@/constants/azkar";

type FilterTab =
  | "all"
  | "morning"
  | "evening"
  | "after-prayer"
  | "sustenance"
  | "peace"
  | "health"
  | "sleep"
  | "anxiety"
  | "travel"
  | "istighfar"
  | "repentance"
  | "favorites"
  | "custom";

/**
 * Normalise Arabic text for fuzzy search:
 *  - Remove tashkeel (harakat, tanwin, shadda, sukun, etc.)
 *  - Unify hamza variants (أ إ آ ء ئ ؤ) → ا / bare letter
 *  - Normalise ta-marbuta → ha
 *  - Normalise alef-maqsura → ya
 */
function normalizeArabic(text: string): string {
  return (
    text
      // Remove tashkeel: U+064B–U+065F, U+0670 (superscript alef)
      .replace(/[\u064B-\u065F\u0670]/g, "")
      // Normalise hamza-bearing alefs → bare alef
      .replace(/[أإآ]/g, "ا")
      // Normalise hamza on waw/ya
      .replace(/[ؤئ]/g, "")
      // Normalise standalone hamza
      .replace(/ء/g, "")
      // Normalise ta marbuta → ha
      .replace(/ة/g, "ه")
      // Normalise alef maqsura → ya
      .replace(/ى/g, "ي")
      .toLowerCase()
  );
}

export default function AzkarScreen() {
  const colors = useAppColors();
  const scale = useTextSize();
  const { t, isRTL } = useTranslation();
  const { settings, isLoaded } = useApp();
  const {
    azkar,
    addCustomZikr,
    updateCustomZikr,
    setActiveZikr,
    startSession,
    reorderAzkar,
  } = useZikr();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (isLoaded && !settings.onboardingComplete) {
      router.replace("/onboarding");
    }
  }, [isLoaded, settings.onboardingComplete]);

  const [filter, setFilter] = useState<FilterTab>("all");
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingZikr, setEditingZikr] = useState<Zikr | null>(null);
  const [formAr, setFormAr] = useState("");
  const [formEn, setFormEn] = useState("");
  const [formTarget, setFormTarget] = useState("33");

  // Reordering is only available when showing the full unfiltered, unsearched list
  const canReorder = filter === "all" && !search.trim();

  const filtered = useMemo(() => {
    let list = azkar;
    if (filter === "favorites") list = list.filter((z) => z.isFavorite);
    if (filter === "custom") list = list.filter((z) => !z.isBuiltIn);
    if (
      filter === "morning" ||
      filter === "evening" ||
      filter === "after-prayer" ||
      filter === "sustenance" ||
      filter === "peace" ||
      filter === "health" ||
      filter === "sleep" ||
      filter === "anxiety" ||
      filter === "travel" ||
      filter === "istighfar" ||
      filter === "repentance"
    ) {
      list = list.filter((z) => z.category === filter);
    }
    if (search.trim()) {
      const raw = search.trim();
      const normQ = normalizeArabic(raw);
      const lowerQ = raw.toLowerCase();
      list = list.filter((z) => {
        // Arabic: compare normalised versions so tashkeel/hamza don't matter
        if (normalizeArabic(z.textAr).includes(normQ)) return true;
        // English text + transliteration: plain lowercase match
        if (z.textEn.toLowerCase().includes(lowerQ)) return true;
        if (z.transliterationEn.toLowerCase().includes(lowerQ)) return true;
        return false;
      });
    }
    return list;
  }, [azkar, filter, search]);

  const openAdd = () => {
    setEditingZikr(null);
    setFormAr("");
    setFormEn("");
    setFormTarget("33");
    setShowAddModal(true);
  };

  const openEdit = (zikr: Zikr) => {
    setEditingZikr(zikr);
    setFormAr(zikr.textAr);
    setFormEn(zikr.textEn);
    setFormTarget(String(zikr.defaultTarget));
    setShowAddModal(true);
  };

  const handleSave = async () => {
    if (!formAr.trim()) {
      Alert.alert("", t.customZikr.arabicPlaceholder);
      return;
    }
    const target = parseInt(formTarget, 10) || 33;
    if (editingZikr) {
      await updateCustomZikr(editingZikr.id, {
        textAr: formAr.trim(),
        textEn: formEn.trim(),
        transliterationEn: formEn.trim(),
        defaultTarget: target,
      });
    } else {
      await addCustomZikr({
        textAr: formAr.trim(),
        textEn: formEn.trim(),
        transliterationEn: formEn.trim(),
        category: "general",
        defaultTarget: target,
        isFavorite: false,
      });
    }
    setShowAddModal(false);
  };

  const handleZikrPress = useCallback(
    (zikr: Zikr) => {
      setActiveZikr(zikr);
      startSession(zikr, zikr.defaultTarget);
      router.push("/counter-screen");
    },
    [setActiveZikr, startSession]
  );

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingTop: topPad + 12,
      paddingHorizontal: 20,
      paddingBottom: 8,
      backgroundColor: colors.background,
    },
    titleRow: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 6,
    },
    credit: {
      fontSize: scale(10),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      opacity: 0.35,
      textAlign: "center",
      letterSpacing: 0.5,
      paddingVertical: 12,
      paddingHorizontal: 24,
    },
    title: {
      fontSize: scale(28),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
    },
    addBtn: {
      backgroundColor: colors.primary,
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
    },
    searchBar: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      paddingHorizontal: 12,
      paddingVertical: 10,
      gap: 8,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 12,
    },
    searchInput: {
      flex: 1,
      fontSize: scale(14),
      fontFamily: "Cairo_400Regular",
      color: colors.foreground,
      textAlign: isRTL ? "right" : "left",
      padding: 0,
    },
    filters: {
      flexDirection: "row",
      gap: 8,
      marginBottom: 4,
      paddingHorizontal: 2,
    },
    filterChip: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },
    filterChipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterChipText: {
      fontSize: scale(13),
      fontFamily: "Cairo_600SemiBold",
      color: colors.mutedForeground,
    },
    filterChipTextActive: {
      color: colors.primaryForeground,
    },
    list: {
      flex: 1,
    },
    emptyContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingTop: 80,
      paddingHorizontal: 40,
    },
    emptyTitle: {
      fontSize: scale(16),
      fontFamily: "Cairo_600SemiBold",
      color: colors.mutedForeground,
      marginTop: 12,
      textAlign: "center",
    },
    emptyDesc: {
      fontSize: scale(13),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      marginTop: 4,
      textAlign: "center",
    },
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
      fontSize: scale(16),
      fontFamily: "Cairo_400Regular",
      color: colors.foreground,
      marginBottom: 14,
      textAlign: isRTL ? "right" : "left",
    },
    arabicInput: {
      fontSize: scale(20),
      fontFamily: "Cairo_700Bold",
      minHeight: 70,
      textAlignVertical: "top",
      writingDirection: "rtl",
      textAlign: "right",
    },
    btnRow: {
      flexDirection: isRTL ? "row-reverse" : "row",
      gap: 12,
      marginTop: 4,
    },
    btn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: colors.radius,
      alignItems: "center",
    },
    btnPrimary: {
      backgroundColor: colors.primary,
    },
    btnSecondary: {
      backgroundColor: colors.secondary,
    },
    btnText: {
      fontSize: scale(15),
      fontFamily: "Cairo_700Bold",
      color: colors.primaryForeground,
    },
    btnSecText: {
      fontSize: scale(15),
      fontFamily: "Cairo_700Bold",
      color: colors.primary,
    },
    bottomPad: {
      height: Platform.OS === "web" ? 100 : insets.bottom + 80,
    },
  });

  const filterOptions: { key: FilterTab; label: string }[] = [
    { key: "all", label: t.azkar.all },
    { key: "morning", label: t.azkar.morning },
    { key: "evening", label: t.azkar.evening },
    { key: "after-prayer", label: t.azkar.afterPrayer },
    { key: "sustenance", label: t.azkar.sustenance },
    { key: "peace", label: t.azkar.peace },
    { key: "health", label: t.azkar.health },
    { key: "sleep", label: t.azkar.sleep },
    { key: "anxiety", label: t.azkar.anxiety },
    { key: "travel", label: t.azkar.travel },
    { key: "istighfar", label: t.azkar.istighfar },
    { key: "repentance", label: t.azkar.repentance },
    { key: "favorites", label: t.azkar.favorites },
    { key: "custom", label: t.azkar.custom },
  ];

  const categoryLabel: Partial<Record<FilterTab, string>> = {
    morning: t.azkar.morning,
    evening: t.azkar.evening,
    "after-prayer": t.azkar.afterPrayer,
    sustenance: t.azkar.sustenance,
    peace: t.azkar.peace,
    health: t.azkar.health,
    sleep: t.azkar.sleep,
    anxiety: t.azkar.anxiety,
    travel: t.azkar.travel,
    istighfar: t.azkar.istighfar,
    repentance: t.azkar.repentance,
  };

  const emptyTitle =
    filter === "favorites"
      ? t.azkar.emptyFavorites
      : filter === "custom"
      ? t.azkar.emptyCustom
      : categoryLabel[filter] ?? (search ? t.common.error : "");

  const emptyDesc =
    filter === "favorites"
      ? t.azkar.emptyFavoritesDesc
      : filter === "custom"
      ? t.azkar.emptyCustomDesc
      : "";

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{t.tabs.azkar}</Text>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={openAdd}
            testID="add-zikr-btn"
          >
            <Ionicons name="add" size={20} color={colors.primaryForeground} />
          </TouchableOpacity>
        </View>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={16} color={colors.mutedForeground} />
          <TextInput
            style={styles.searchInput}
            placeholder={t.azkar.search}
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {filterOptions.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[
                styles.filterChip,
                filter === f.key && styles.filterChipActive,
              ]}
              onPress={() => setFilter(f.key)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filter === f.key && styles.filterChipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        style={styles.list}
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <ZikrCard
            zikr={item}
            onPress={() => handleZikrPress(item)}
            onEdit={!item.isBuiltIn ? () => openEdit(item) : undefined}
            onMoveUp={
              canReorder && index > 0
                ? () => reorderAzkar(index, index - 1)
                : undefined
            }
            onMoveDown={
              canReorder && index < filtered.length - 1
                ? () => reorderAzkar(index, index + 1)
                : undefined
            }
          />
        )}
        ListEmptyComponent={
          emptyTitle ? (
            <View style={styles.emptyContainer}>
              <Ionicons
                name={filter === "favorites" ? "star-outline" : "book-outline"}
                size={48}
                color={colors.border}
              />
              <Text style={styles.emptyTitle}>{emptyTitle}</Text>
              <Text style={styles.emptyDesc}>{emptyDesc}</Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          <View>
            <View style={styles.bottomPad} />
            <Text style={styles.credit}>
              {isRTL
                ? "بدعم من محمد حسن إبراهيم"
                : "Powered by Mohamed Hassan Ibrahim"}
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        onRequestClose={() => { Keyboard.dismiss(); setShowAddModal(false); }}
        statusBarTranslucent
      >
        {/* Outer TWF: tapping the dark overlay dismisses keyboard + modal */}
        <TouchableWithoutFeedback onPress={() => { Keyboard.dismiss(); setShowAddModal(false); }}>
          <View style={styles.modalOverlay}>
            {/* KAV slides the sheet up when keyboard appears on iOS */}
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : undefined}
              style={{ width: "100%" }}
            >
              {/* Inner TWF: tapping inside the sheet only dismisses keyboard */}
              <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>
                    {editingZikr ? t.customZikr.editTitle : t.customZikr.title}
                  </Text>
                  <Text style={styles.label}>{t.customZikr.arabicText}</Text>
                  <TextInput
                    style={[styles.input, styles.arabicInput]}
                    placeholder={t.customZikr.arabicPlaceholder}
                    placeholderTextColor={colors.mutedForeground}
                    value={formAr}
                    onChangeText={setFormAr}
                    multiline
                  />
                  <Text style={styles.label}>{t.customZikr.englishText}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={t.customZikr.englishPlaceholder}
                    placeholderTextColor={colors.mutedForeground}
                    value={formEn}
                    onChangeText={setFormEn}
                  />
                  <Text style={styles.label}>{t.customZikr.targetCount}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="33"
                    placeholderTextColor={colors.mutedForeground}
                    value={formTarget}
                    onChangeText={setFormTarget}
                    keyboardType="number-pad"
                    returnKeyType="done"
                    onSubmitEditing={Keyboard.dismiss}
                  />
                  <View style={styles.btnRow}>
                    <TouchableOpacity
                      style={[styles.btn, styles.btnSecondary]}
                      onPress={() => { Keyboard.dismiss(); setShowAddModal(false); }}
                    >
                      <Text style={styles.btnSecText}>{t.customZikr.cancel}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.btn, styles.btnPrimary]}
                      onPress={handleSave}
                    >
                      <Text style={styles.btnText}>{t.customZikr.save}</Text>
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
