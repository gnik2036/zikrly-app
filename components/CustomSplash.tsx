import React, { useEffect, useRef } from "react";
import {
  Animated,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const GREEN = "#2D6A4F";
const WHITE = "#FFFFFF";

interface Props {
  ready: boolean;
  onHidden: () => void;
}

export function CustomSplash({ ready, onHidden }: Props) {
  const opacity = useRef(new Animated.Value(1)).current;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (ready) {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 380,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) onHidden();
      });
    }
  }, [ready, opacity, onHidden]);

  const bottomPad = Math.max(
    Platform.OS === "web" ? 24 : insets.bottom,
    24
  );

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <View style={styles.center}>
        <Image
          source={require("@/assets/images/icon.png")}
          style={styles.icon}
          resizeMode="contain"
          fadeDuration={0}
        />
        <Text style={styles.title}>Zikrly</Text>
        <Text style={styles.arabic}>ذِكْرلي</Text>
      </View>
      <Text style={[styles.powered, { paddingBottom: bottomPad }]}>
        Powered by MHI
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 9999,
    elevation: 9999,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 0,
  },
  icon: {
    width: 140,
    height: 140,
    borderRadius: 32,
    marginBottom: 28,
  },
  title: {
    fontFamily: "Cairo_700Bold",
    fontSize: 38,
    color: WHITE,
    letterSpacing: 1,
    marginBottom: 6,
  },
  arabic: {
    fontFamily: "Cairo_500Medium",
    fontSize: 20,
    color: WHITE,
    opacity: 0.65,
    letterSpacing: 0.5,
  },
  powered: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: WHITE,
    opacity: 0.35,
    letterSpacing: 0.8,
  },
});
