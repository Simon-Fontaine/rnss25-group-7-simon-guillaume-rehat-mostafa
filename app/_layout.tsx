import "../global.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { MapSettingsProvider } from "@/contexts/MapSettingsContext";
import { queryClient } from "@/lib/queryClient";
import { Ionicons } from "@expo/vector-icons";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { PaperProvider } from "react-native-paper";

export default function RootLayout() {
  useEffect(() => {
    // Ensure icon fonts are loaded
    Ionicons.loadFont();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <PaperProvider>
        <AuthProvider>
          <MapSettingsProvider>
            <StatusBar style="dark" backgroundColor="#ffffff" />
            <Stack
              screenOptions={{
                headerShown: false,
                animation: "fade",
              }}>
              <Stack.Screen name="index" />
              <Stack.Screen
                name="(auth)"
                options={{ animation: "slide_from_bottom" }}
              />
              <Stack.Screen
                name="(protected)"
                options={{ animation: "fade" }}
              />
            </Stack>
          </MapSettingsProvider>
        </AuthProvider>
      </PaperProvider>
    </QueryClientProvider>
  );
}
