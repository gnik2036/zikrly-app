import React from "react";
import {
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppColors } from "@/hooks/useAppColors";
import { useTranslation } from "@/hooks/useTranslation";
import { useTextSize } from "@/hooks/useTextSize";
import { useZikr } from "@/context/ZikrContext";
import type { Zikr } from "@/constants/azkar";

interface Props {
  zikr: Zikr;
  onPress: () => void;
  onEdit?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  showActions?: boolean;
}

export function ZikrCard({
  zikr,
  onPress,
  onEdit,
  onMoveUp,
  onMoveDown,
  showActions = true,
}: Props) {
  const colors = useAppColors();
  const { t, isRTL } = useTranslation();
  const scale = useTextSize();
  const { toggleFavorite, deleteCustomZikr } = useZikr();

  const handleDelete = () => {
    Alert.alert(t.azkar.deleteZikr, t.azkar.deleteConfirm, [
      { text: t.azkar.cancel, style: "cancel" },
      {
        text: t.azkar.delete,
        style: "destructive",
        onPress: () => deleteCustomZikr(zikr.id),
      },
    ]);
  };

  const handleShare = async () => {
    try {
      const text = isRTL
        ? `${zikr.textAr}\n\n${zikr.transliterationEn}\n\n— Zikrly`
        : `${zikr.textAr}\n\n${zikr.textEn}\n\n${zikr.transliterationEn}\n\n— Zikrly`;
      await Share.share({ message: text });
    } catch {
      // User cancelled or share unavailable — silently ignore
    }
  };

  const showReorder = !!(onMoveUp || onMoveDown);

  const styles = StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 16,
      marginHorizontal: 16,
      marginVertical: 6,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
    },
    row: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    arabicText: {
      fontSize: scale(22),
      fontFamily: "Cairo_700Bold",
      color: colors.foreground,
      textAlign: "right",
      flex: 1,
      lineHeight: scale(36),
      writingDirection: "rtl",
    },
    transliteration: {
      fontSize: scale(12),
      color: colors.mutedForeground,
      marginTop: 2,
      fontFamily: "Cairo_400Regular",
      textAlign: isRTL ? "right" : "left",
    },
    englishText: {
      fontSize: scale(13),
      color: colors.mutedForeground,
      marginTop: 2,
      fontFamily: "Cairo_400Regular",
      textAlign: isRTL ? "right" : "left",
    },
    targetBadge: {
      backgroundColor: colors.secondary,
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 4,
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      gap: 4,
    },
    targetText: {
      fontSize: scale(12),
      color: colors.primary,
      fontFamily: "Cairo_600SemiBold",
    },
    actions: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      gap: 12,
      marginTop: 2,
    },
    iconBtn: {
      padding: 4,
    },
    reorderCol: {
      flexDirection: "column",
      alignItems: "center",
      gap: 2,
      marginLeft: isRTL ? 0 : 8,
      marginRight: isRTL ? 8 : 0,
    },
    reorderBtn: {
      padding: 3,
    },
  });

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.75}
      testID={`zikr-card-${zikr.id}`}
    >
      <View style={styles.row}>
        {/* Reorder arrows — shown on the leading edge */}
        {showReorder && (
          <View style={styles.reorderCol}>
            <TouchableOpacity
              style={[styles.reorderBtn, !onMoveUp && { opacity: 0.25 }]}
              onPress={onMoveUp}
              disabled={!onMoveUp}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              accessibilityLabel={t.azkar.moveUp}
            >
              <Ionicons
                name="chevron-up"
                size={16}
                color={colors.mutedForeground}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.reorderBtn, !onMoveDown && { opacity: 0.25 }]}
              onPress={onMoveDown}
              disabled={!onMoveDown}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              accessibilityLabel={t.azkar.moveDown}
            >
              <Ionicons
                name="chevron-down"
                size={16}
                color={colors.mutedForeground}
              />
            </TouchableOpacity>
          </View>
        )}

        <View
          style={{
            flex: 1,
            marginRight: isRTL ? 0 : 12,
            marginLeft: isRTL ? 12 : 0,
          }}
        >
          <Text style={styles.arabicText}>{zikr.textAr}</Text>
          <Text style={styles.transliteration}>{zikr.transliterationEn}</Text>
          {!isRTL && <Text style={styles.englishText}>{zikr.textEn}</Text>}
        </View>

        <View
          style={{ alignItems: isRTL ? "flex-start" : "flex-end", gap: 8 }}
        >
          <View style={styles.targetBadge}>
            <Text style={styles.targetText}>{zikr.defaultTarget}</Text>
          </View>
          {showActions && (
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.iconBtn}
                onPress={handleShare}
                accessibilityLabel={t.azkar.share}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Ionicons
                  name="share-outline"
                  size={17}
                  color={colors.mutedForeground}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.iconBtn}
                onPress={() => toggleFavorite(zikr.id)}
                testID={`favorite-btn-${zikr.id}`}
              >
                <Ionicons
                  name={zikr.isFavorite ? "star" : "star-outline"}
                  size={18}
                  color={
                    zikr.isFavorite ? colors.accent : colors.mutedForeground
                  }
                />
              </TouchableOpacity>
              {!zikr.isBuiltIn && (
                <>
                  {onEdit && (
                    <TouchableOpacity style={styles.iconBtn} onPress={onEdit}>
                      <Ionicons
                        name="pencil-outline"
                        size={16}
                        color={colors.mutedForeground}
                      />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={styles.iconBtn}
                    onPress={handleDelete}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={16}
                      color={colors.destructive}
                    />
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}
