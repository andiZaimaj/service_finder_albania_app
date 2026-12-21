import React, { useEffect, useCallback } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { InstrumentSerif_400Regular_Italic } from "@expo-google-fonts/instrument-serif";
import * as SplashScreen from "expo-splash-screen";
import { queryClient } from "@/lib/queryClient";
import { useAuthStore } from "@/store/authStore";
import { useLanguageStore } from "@/store/languageStore";
import { useSavedStore } from "@/store/savedStore";
import { Colors } from "@/constants/colors";
import "../global.css";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const loadStoredAuth = useAuthStore((s) => s.loadStoredAuth);
  const isAuthLoading = useAuthStore((s) => s.isLoading);
  const isAdmin = useAuthStore((s) => s.user?.role === "ADMIN");
  const loadLocale = useLanguageStore((s) => s.loadLocale);
  const isLocaleLoaded = useLanguageStore((s) => s.isLoaded);
  const loadSaved = useSavedStore((s) => s.loadSaved);

  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    InstrumentSerif_400Regular_Italic,
  });

  useEffect(() => {
    loadStoredAuth();
    loadLocale();
    loadSaved();
  }, [loadStoredAuth, loadLocale, loadSaved]);

  // Wait for the saved session and language so the first screen does not flicker.
  const isReady = fontsLoaded && !isAuthLoading && isLocaleLoaded;

  const onLayoutReady = useCallback(async () => {
    if (isReady) {
      await SplashScreen.hideAsync();
    }
  }, [isReady]);

  useEffect(() => {
    onLayoutReady();
  }, [onLayoutReady]);

  if (!isReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.cream },
            animation: "slide_from_right",
          }}
        >
          {/* The first screen is where people end up who may not open a guarded one. */}
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="worker/[id]" />
          <Stack.Screen name="job/[id]" />
          <Stack.Screen name="job/create" />
          <Stack.Screen name="job/browse" />
          <Stack.Screen name="job/my-jobs" />
          <Stack.Screen name="job/my-proposals" />
          <Stack.Screen name="profile/edit" />
          <Stack.Screen name="proposal/[jobId]" />
          <Stack.Screen name="review/create" />
          <Stack.Screen name="subscription/index" />
          <Stack.Screen name="notifications/index" />
          <Stack.Screen name="messages/[userId]" />
          <Stack.Protected guard={isAdmin}>
            <Stack.Screen name="admin" />
          </Stack.Protected>
          <Stack.Screen name="+not-found" />
        </Stack>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
