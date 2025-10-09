import { NavigationBar } from "@/components/NavigationBar";
import { useAuth } from "@/contexts/AuthContext";
import { Redirect, Stack, usePathname } from "expo-router";
import { ActivityIndicator, View } from "react-native";

export default function ProtectedLayout() {
  const { user, isLoading, isInitialized, needsOnboarding } = useAuth();
  const pathname = usePathname();

  // Show loading while initializing
  if (!isInitialized || isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  // Redirect unauthenticated users to login
  if (!user) {
    return <Redirect href="/login" />;
  }

  // Handle onboarding redirect
  if (needsOnboarding && !pathname.includes("/onboarding")) {
    return <Redirect href="/onboarding" />;
  }

  // Prevent going back from onboarding if still needed
  if (!needsOnboarding && pathname.includes("/onboarding")) {
    return <Redirect href="/home" />;
  }

  // Hide tab bar on specific screens
  const shouldShowTabBar =
    !pathname.includes("/onboarding") &&
    !pathname.includes("/search") &&
    !pathname.includes("/profile-settings") &&
    !pathname.includes("/book/");

  return (
    <View className="flex-1">
      <Stack
        screenOptions={{
          headerShown: false,
          gestureEnabled: true,
          animation: "slide_from_right",
        }}>
        <Stack.Screen name="home" options={{ animation: "none" }} />
        <Stack.Screen name="map" options={{ animation: "none" }} />
        <Stack.Screen name="profile" options={{ animation: "none" }} />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="browse" />
        <Stack.Screen name="book/[id]" />
        <Stack.Screen
          name="search"
          options={{
            animation: "slide_from_bottom",
            presentation: "modal",
          }}
        />
        <Stack.Screen
          name="profile-settings"
          options={{
            animation: "slide_from_bottom",
            presentation: "modal",
          }}
        />
      </Stack>
      {shouldShowTabBar && <NavigationBar />}
    </View>
  );
}
