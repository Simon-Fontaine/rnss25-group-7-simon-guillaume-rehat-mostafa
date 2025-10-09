import Library from "@/components/Library";
import ProfileHeader from "@/components/ProfileHeader";
import { useAuth } from "@/contexts/AuthContext";
import { queryClient } from "@/lib/queryClient";
import { queryKeys } from "@/lib/queryKeys";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Profile() {
  const { refreshSession, user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      // Refresh user session
      await refreshSession();
      // Invalidate all user-related queries
      await queryClient.invalidateQueries({ queryKey: queryKeys.lists() });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.stats(user?.id || ""),
      });
    } catch (error) {
      console.error("Error refreshing profile:", error);
    } finally {
      setRefreshing(false);
    }
  }, [refreshSession, user]);

  return (
    <SafeAreaView
      className="flex-1 bg-gray-50"
      edges={["top", "left", "right"]}>
      <View className="flex-1">
        {/* Header with Search and Settings */}
        <View className="bg-white px-6 py-4 shadow-sm">
          <View className="flex-row items-center justify-between">
            <TouchableOpacity
              onPress={() => router.push("/(protected)/search")}
              className="rounded-full bg-gray-100 p-2"
              activeOpacity={0.7}>
              <Ionicons name="search" size={24} color="#6B7280" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push("/(protected)/profile-settings")}
              className="rounded-full bg-gray-100 p-2"
              activeOpacity={0.7}>
              <Ionicons name="settings-outline" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#3B82F6"
              colors={["#3B82F6"]}
            />
          }>
          <ProfileHeader />
          <Library />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
