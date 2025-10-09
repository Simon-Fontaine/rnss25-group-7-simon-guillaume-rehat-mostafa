import React from "react";
import { ActivityIndicator, Text, View } from "react-native";

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

export function LoadingOverlay({ visible, message }: LoadingOverlayProps) {
  if (!visible) return null;

  return (
    <View className="absolute inset-0 z-50 flex items-center justify-center bg-black/50">
      <View className="rounded-lg bg-white p-6 shadow-lg">
        <ActivityIndicator size="large" color="#3B82F6" />
        {message && (
          <Text className="mt-3 text-center text-base text-gray-700">
            {message}
          </Text>
        )}
      </View>
    </View>
  );
}
