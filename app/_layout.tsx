import {
  Cairo_400Regular,
  Cairo_500Medium,
  Cairo_600SemiBold,
  Cairo_700Bold,
  Cairo_900Black,
  useFonts,
} from "@expo-google-fonts/cairo";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useCallback, useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { CustomSplash } from "@/components/CustomSplash";
import { AppProvider, useApp } from "@/context/AppContext";
import { ZikrProvider, useZikr } from "@/context/ZikrContext";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="counter-screen"
        options={{ presentation: "modal", animation: "slide_from_bottom" }}
      />
      <Stack.Screen name="onboarding" />
    </Stack>
  );
}

/**
 * Renders a custom full-screen splash overlay while settings + zikr data
 * hydrate from AsyncStorage. The overlay fades out once both are ready,
 * then the native expo-splash-screen is dismissed — eliminating the blank
 * flash and theme-language flicker that occurred when returning null.
 */
function SplashGate({ children }: { children: React.ReactNode }) {
  const { isLoaded: settingsLoaded } = useApp();
  const { isLoaded: zikrLoaded } = useZikr();
  const ready = settingsLoaded && zikrLoaded;
  const [overlayVisible, setOverlayVisible] = useState(true);

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  const handleHidden = useCallback(() => {
    setOverlayVisible(false);
  }, []);

  return (
    <>
      {children}
      {overlayVisible && (
        <CustomSplash ready={ready} onHidden={handleHidden} />
      )}
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Cairo_400Regular,
    Cairo_500Medium,
    Cairo_600SemiBold,
    Cairo_700Bold,
    Cairo_900Black,
  });

  // Keep splash visible while fonts are loading.
  // SplashGate will hide it once both fonts and data are ready.
  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <KeyboardProvider>
              <AppProvider>
                <ZikrProvider>
                  <SplashGate>
                    <RootLayoutNav />
                  </SplashGate>
                </ZikrProvider>
              </AppProvider>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
