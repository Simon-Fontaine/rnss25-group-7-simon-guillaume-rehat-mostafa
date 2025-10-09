import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import * as Haptics from "expo-haptics";
import { router, usePathname } from "expo-router";
import React from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const tabs = [
  { name: "home", label: "Discover", icon: "compass" },
  { name: "map", label: "Explore", icon: "map-location-dot" },
  {
    name: "profile",
    label: "Profile",
    icon: "circle-user",
    activeIcon: "user-circle",
  },
];

export function NavigationBar() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const getActiveTab = () => {
    if (pathname.includes("/home")) return "home";
    if (pathname.includes("/map")) return "map";
    if (pathname.includes("/profile")) return "profile";
    return "home";
  };

  const activeTab = getActiveTab();

  const handleTabPress = (tabName: string) => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    router.replace(`/(protected)/${tabName}` as any);
  };

  return (
    <View
      className="border-t border-gray-200 bg-white shadow-lg"
      style={{ paddingBottom: insets.bottom }}>
      <View className="flex-row px-4 pb-2.5 pt-2.5">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.name;
          return (
            <Pressable
              key={tab.name}
              className="flex-1 items-center justify-center py-2"
              onPress={() => handleTabPress(tab.name)}>
              <View
                className={`mb-0.5 h-10 w-10 items-center justify-center rounded-full ${
                  isActive ? "bg-blue-50" : "bg-transparent"
                }`}>
                <FontAwesome6
                  name={
                    (isActive && tab.activeIcon
                      ? tab.activeIcon
                      : tab.icon) as any
                  }
                  size={isActive ? 22 : 20}
                  color={isActive ? "#3B82F6" : "#9CA3AF"}
                />
              </View>
              <Text
                className={`mt-1 text-xs font-semibold ${
                  isActive ? "text-blue-500" : "text-gray-400"
                }`}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
