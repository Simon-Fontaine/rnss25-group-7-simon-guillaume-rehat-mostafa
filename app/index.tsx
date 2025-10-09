import { useAuth } from "@/contexts/AuthContext";
import { Redirect } from "expo-router";
import { ActivityIndicator, Text, View } from "react-native";

export default function Index() {
  const { user, isInitialized, needsOnboarding } = useAuth();

  // Show loading while initializing
  if (!isInitialized) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <View className="items-center">
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text className="mt-4 text-gray-600">Loading...</Text>
        </View>
      </View>
    );
  }

  // Route based on auth status
  if (!user) {
    return <Redirect href="/login" />;
  }

  if (needsOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/home" />;
}
