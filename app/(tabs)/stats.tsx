import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppColors } from "@/hooks/useAppColors";
import { useTextSize } from "@/hooks/useTextSize";
import { useTranslation } from "@/hooks/useTranslation";
import { useZikr } from "@/context/ZikrContext";
import { useApp } from "@/context/AppContext";
import { CircularProgress } from "@/components/CircularProgress";

function StatCard({
  icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: string;
  label: string;
  value: string | number;
  sub?: string;
  accent?: boolean;
}) {
  const colors = useAppColors();
  const scale = useTextSize();
  const styles = StyleSheet.create({
    card: {
      flex: 1,
      backgroundColor: accent ? colors.primary : colors.card,
      borderRadius: colors.radius,
      padding: 16,
      gap: 6,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    label: {
      fontSize: scale(12),
      fontFamily: "Cairo_400Regular",
      color: accent ? colors.primaryForeground : colors.mutedForeground,
      opacity: 0.8,
    },
    value: {
      fontSize: scale(28),
      fontFamily: "Cairo_900Black",
      color: accent ? colors.primaryForeground : colors.foreground,
    },
    sub: {
      fontSize: scale(12),
      fontFamily: "Cairo_400Regular",
      color: accent ? colors.primaryForeground : colors.mutedForeground,
      opacity: 0.7,
    },
  });
  return (
    <View style={styles.card}>
      <Ionicons
        name={icon as any}
        size={18}
        color={accent ? colors.primaryForeground : colors.primary}
        style={{ opacity: 0.9 }}
      />
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {sub && <Text style={styles.sub}>{sub}</Text>}
    </View>
  );
}

export default function StatsScreen() {
  const colors = useAppColors();
  const scale = useTextSize();
  const { t, isRTL, lang } = useTranslation();
  const insets = useSafeAreaInsets();
  const {
    getTodayCount,
    getWeeklyData,
    lifetimeCount,
    currentStreak,
    longestStreak,
    sessions,
    dailyRecords,
  } = useZikr();
  const { settings } = useApp();

  const todayCount = getTodayCount();
  const weeklyData = getWeeklyData();
  const weekTotal = weeklyData.reduce((acc, d) => acc + d.count, 0);
  const completedSessions = sessions.filter((s) => s.isComplete).length;
  const maxInWeek = Math.max(...weeklyData.map((d) => d.count), 1);
  const goalProgress = Math.min(todayCount / Math.max(settings.dailyGoal, 1), 1);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const hasData = lifetimeCount > 0 || dailyRecords.length > 0;

  // Chart always renders oldest→newest left to right for both LTR and RTL
  // (standard time-axis convention). In Arabic mode we just swap the labels.
  const chartData = weeklyData;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scroll: {
      flex: 1,
    },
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
    row: {
      flexDirection: isRTL ? "row-reverse" : "row",
      gap: 12,
      marginHorizontal: 16,
      marginBottom: 12,
    },
    section: {
      marginHorizontal: 16,
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: scale(14),
      fontFamily: "Cairo_600SemiBold",
      color: colors.mutedForeground,
      marginBottom: 10,
      textAlign: isRTL ? "right" : "left",
    },
    goalCard: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 16,
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      gap: 16,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    goalInfo: {
      flex: 1,
    },
    goalLabel: {
      fontSize: scale(14),
      fontFamily: "Cairo_600SemiBold",
      color: colors.foreground,
      textAlign: isRTL ? "right" : "left",
    },
    goalValue: {
      fontSize: scale(13),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      textAlign: isRTL ? "right" : "left",
      marginTop: 2,
    },
    chartCard: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 16,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    chartBars: {
      flexDirection: "row",
      alignItems: "flex-end",
      height: 100,
      gap: 8,
    },
    barGroup: {
      flex: 1,
      alignItems: "center",
      justifyContent: "flex-end",
      gap: 4,
    },
    bar: {
      width: "80%",
      backgroundColor: colors.primary,
      borderRadius: 4,
      opacity: 0.85,
      minHeight: 4,
    },
    barToday: {
      backgroundColor: colors.accent,
      opacity: 1,
    },
    dayLabel: {
      fontSize: scale(10),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
    },
    emptyContainer: {
      alignItems: "center",
      paddingTop: 60,
      paddingHorizontal: 40,
    },
    emptyTitle: {
      fontSize: scale(17),
      fontFamily: "Cairo_600SemiBold",
      color: colors.mutedForeground,
      textAlign: "center",
      marginTop: 16,
    },
    emptyDesc: {
      fontSize: scale(14),
      fontFamily: "Cairo_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
      marginTop: 6,
    },
    bottom: {
      height: Platform.OS === "web" ? 100 : insets.bottom + 80,
    },
  });

  if (!hasData) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{t.tabs.stats}</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Ionicons name="bar-chart-outline" size={64} color={colors.border} />
          <Text style={styles.emptyTitle}>{t.stats.noData}</Text>
          <Text style={styles.emptyDesc}>{t.stats.noDataDesc}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>{t.tabs.stats}</Text>
        </View>

        <View style={styles.row}>
          <StatCard
            icon="today-outline"
            label={t.stats.today}
            value={todayCount}
            accent
          />
          <StatCard
            icon="calendar-outline"
            label={t.stats.thisWeek}
            value={weekTotal}
          />
          <StatCard
            icon="infinite-outline"
            label={t.stats.total}
            value={lifetimeCount}
          />
        </View>

        <View style={styles.row}>
          <StatCard
            icon="flame-outline"
            label={t.stats.currentStreak}
            value={currentStreak}
            sub={t.stats.days}
          />
          <StatCard
            icon="trophy-outline"
            label={t.stats.longestStreak}
            value={longestStreak}
            sub={t.stats.days}
          />
          <StatCard
            icon="checkmark-circle-outline"
            label={t.stats.sessions}
            value={completedSessions}
            sub={t.stats.completed}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.stats.goalProgress}</Text>
          <View style={styles.goalCard}>
            <CircularProgress
              size={72}
              progress={goalProgress}
              strokeWidth={7}
              color={goalProgress >= 1 ? colors.accent : colors.primary}
              backgroundColor={colors.muted}
            >
              <Text
                style={{
                  fontSize: scale(14),
                  fontFamily: "Cairo_700Bold",
                  color: colors.foreground,
                }}
              >
                {Math.round(goalProgress * 100)}%
              </Text>
            </CircularProgress>
            <View style={styles.goalInfo}>
              <Text style={styles.goalLabel}>{t.stats.dailyGoal}</Text>
              <Text style={styles.goalValue}>
                {todayCount} / {settings.dailyGoal}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.stats.weeklyProgress}</Text>
          <View style={styles.chartCard}>
            <View style={styles.chartBars}>
              {chartData.map((d, i) => {
                const isToday = i === chartData.length - 1;
                const barHeight = (d.count / maxInWeek) * 80;
                // Use the Arabic short name directly — no slicing needed
                const label = lang === "ar" ? d.arDay : d.day.slice(0, 3);
                return (
                  <View key={i} style={styles.barGroup}>
                    <View
                      style={[
                        styles.bar,
                        { height: Math.max(barHeight, 4) },
                        isToday && styles.barToday,
                      ]}
                    />
                    <Text style={styles.dayLabel}>{label}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        <View style={styles.bottom} />
      </ScrollView>
    </View>
  );
}
