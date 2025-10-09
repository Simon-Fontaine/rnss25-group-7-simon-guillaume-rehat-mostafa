import React from "react";
import { View } from "react-native";

export function BookGridSkeleton() {
  return (
    <View className="flex-1 px-4 py-4">
      <View className="flex-row flex-wrap justify-between">
        {Array.from({ length: 12 }).map((_, index) => (
          <View key={index} className="mb-6 w-[31%]">
            <View className="mb-2 h-48 w-full rounded-lg bg-gray-200" />
            <View className="mb-1 h-4 w-full rounded bg-gray-200" />
            <View className="mb-1 h-3 w-3/4 rounded bg-gray-200" />
            <View className="h-3 w-1/2 rounded bg-gray-200" />
          </View>
        ))}
      </View>
    </View>
  );
}
