import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { TouchableOpacity } from "react-native";

export default function SettingsMenu() {
  const handleSettingsPress = () => {
    // Open settings as a modal
    router.push("/(protected)/profile-settings");
  };

  return (
    <TouchableOpacity
      onPress={handleSettingsPress}
      className="rounded-full bg-gray-100 p-2"
      activeOpacity={0.7}>
      <Ionicons name="settings-outline" size={24} color="#6B7280" />
    </TouchableOpacity>
  );
}
