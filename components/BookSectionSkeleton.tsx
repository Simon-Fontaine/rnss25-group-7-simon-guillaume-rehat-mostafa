import React from "react";
import { ScrollView, Text, View } from "react-native";

interface BookSectionSkeletonProps {
  title: string;
}

export function BookSectionSkeleton({ title }: BookSectionSkeletonProps) {
  return (
    <View className="mb-6">
      <View className="mb-4 flex-row items-center justify-between px-6">
        <Text className="text-xl font-bold text-gray-900">{title}</Text>
        <View className="h-4 w-12 rounded bg-gray-200" />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="px-6">
        {Array.from({ length: 5 }).map((_, index) => (
          <View key={index} className="mr-4 w-32">
            <View className="mb-2 h-48 w-32 rounded-lg bg-gray-200" />
            <View className="mb-1 h-4 w-24 rounded bg-gray-200" />
            <View className="mb-1 h-3 w-20 rounded bg-gray-200" />
            <View className="h-3 w-16 rounded bg-gray-200" />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
