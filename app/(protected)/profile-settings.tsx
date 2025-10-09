import { FormInput } from "@/components/FormInput";
import { useAuth } from "@/contexts/AuthContext";
import { ProfileCreateData } from "@/types/profile.types";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileSettingsScreen() {
  const { profile, updateProfile, signOut, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  // Local state for real-time updates
  const [formData, setFormData] = useState<ProfileCreateData>({
    username: profile?.username || "",
    full_name: profile?.full_name || "",
    bio: profile?.bio || "",
    location: profile?.location || "",
  });

  useEffect(() => {
    setFormData({
      username: profile?.username || "",
      full_name: profile?.full_name || "",
      bio: profile?.bio || "",
      location: profile?.location || "",
    });
    setSaveMessage("");
  }, [profile]);

  const showSuccessMessage = (message: string) => {
    setSaveMessage(message);
    setTimeout(() => setSaveMessage(""), 3000);
  };

  const handleFieldChange = (field: keyof ProfileCreateData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    // Check if there are any changes
    const hasChanges =
      JSON.stringify(formData) !==
      JSON.stringify({
        username: profile?.username || "",
        full_name: profile?.full_name || "",
        bio: profile?.bio || "",
        location: profile?.location || "",
      });

    if (!hasChanges) {
      showSuccessMessage("No changes to save");
      return;
    }

    setLoading(true);
    try {
      await updateProfile(formData);
      showSuccessMessage("Profile updated successfully!");
    } catch (error: any) {
      console.error("Error updating profile:", error);
      const message = error.message?.includes("duplicate key")
        ? "This username is already taken. Please choose another."
        : "Failed to update profile. Please try again.";
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
            router.replace("/login");
          } catch (error) {
            console.error("Sign out failed:", error);
            Alert.alert("Error", "Failed to sign out. Please try again.");
          }
        },
      },
    ]);
  };

  const handleClose = () => {
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
        <Text className="flex-1 text-lg font-semibold text-gray-900">
          Profile Settings
        </Text>
        {loading ? (
          <ActivityIndicator size="small" color="#3B82F6" className="mr-3" />
        ) : saveMessage ? (
          <Text className="mr-3 text-sm font-medium text-green-600">
            {saveMessage}
          </Text>
        ) : null}
        <TouchableOpacity onPress={handleClose}>
          <Ionicons name="close" size={24} color="#6B7280" />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 bg-gray-50">
        {/* Profile Info */}
        <View className="mb-4 bg-white px-6 py-4">
          <Text className="mb-1 text-lg font-semibold text-gray-900">
            {user?.email}
          </Text>
          <Text className="text-sm text-gray-600">
            @{profile?.username || "loading..."}
          </Text>
        </View>

        {/* Profile Information Section */}
        <View className="mb-4 bg-white px-6 py-4">
          <Text className="mb-3 text-base font-medium text-gray-900">
            Profile Information
          </Text>

          <FormInput
            label="Username"
            placeholder="Enter username"
            value={formData.username}
            onChangeText={(value) => handleFieldChange("username", value)}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
          />

          <FormInput
            label="Full Name"
            placeholder="Enter your full name"
            value={formData.full_name}
            onChangeText={(value) => handleFieldChange("full_name", value)}
            autoCapitalize="words"
            editable={!loading}
          />

          <FormInput
            label="Bio"
            placeholder="Tell us about yourself"
            value={formData.bio}
            onChangeText={(value) => handleFieldChange("bio", value)}
            multiline
            numberOfLines={3}
            maxLength={200}
            editable={!loading}
          />

          <FormInput
            label="Location"
            placeholder="Where are you located?"
            value={formData.location}
            onChangeText={(value) => handleFieldChange("location", value)}
            autoCapitalize="words"
            editable={!loading}
          />

          <TouchableOpacity
            onPress={handleSaveProfile}
            className="rounded-lg bg-blue-500 px-4 py-2"
            disabled={loading}>
            <Text className="text-center font-medium text-white">
              Save Profile
            </Text>
          </TouchableOpacity>
        </View>

        {/* Account Information Section */}
        <View className="mb-4 bg-white px-6 py-4">
          <Text className="mb-3 text-base font-medium text-gray-900">
            Account Information
          </Text>

          <View className="mb-4 rounded-lg bg-gray-50 p-3">
            <View className="flex-row items-center">
              <Ionicons name="mail-outline" size={20} color="#6B7280" />
              <View className="ml-3 flex-1">
                <Text className="text-sm text-gray-500">Email Address</Text>
                <Text className="text-base text-gray-900">{user?.email}</Text>
              </View>
            </View>
          </View>

          <View className="rounded-lg bg-gray-50 p-3">
            <View className="flex-row items-center">
              <Ionicons name="calendar-outline" size={20} color="#6B7280" />
              <View className="ml-3 flex-1">
                <Text className="text-sm text-gray-500">Member Since</Text>
                <Text className="text-base text-gray-900">
                  {profile?.created_at
                    ? new Date(profile.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                    : "Recently"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Actions Section */}
        <View className="mb-6 bg-white px-6 py-4">
          <Text className="mb-3 text-base font-medium text-gray-900">
            Account Actions
          </Text>

          <TouchableOpacity
            onPress={handleSignOut}
            className="flex-row items-center rounded-lg bg-red-50 p-3"
            disabled={loading}>
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text className="ml-3 font-medium text-red-600">Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
