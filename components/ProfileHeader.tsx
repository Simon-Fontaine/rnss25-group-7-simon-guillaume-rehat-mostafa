import { useAuth } from "@/contexts/AuthContext";
import { useBookStats } from "@/hooks/useBooks";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  Text,
  View,
} from "react-native";

export default function ProfileHeader() {
  const { profile, updateProfile } = useAuth();
  const { data: stats, isLoading } = useBookStats();
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
      })
    : "Recently";

  const handleChangeAvatar = async () => {
    try {
      // Request permissions
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow access to your photos to change your profile picture."
        );
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8, // Reduced from 1 to optimize file size
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      setUploadingAvatar(true);

      const image = result.assets[0];
      const ext = image.uri.split(".").pop()?.toLowerCase() || "jpg";
      const fileName = `${profile?.id}-${Date.now()}.${ext}`;

      // Create form data for upload
      const formData = new FormData();
      formData.append("file", {
        uri: image.uri,
        type: `image/${ext}`,
        name: fileName,
      } as any);

      // Upload to Supabase storage
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, formData, {
          contentType: `image/${ext}`,
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(fileName);

      // Update profile with new avatar URL
      await updateProfile({ avatar_url: publicUrl });

      Alert.alert("Success", "Your profile picture has been updated!");
    } catch (error: any) {
      console.error("Avatar upload error:", error);
      Alert.alert(
        "Upload Failed",
        error.message || "Failed to update profile picture. Please try again."
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <View className="bg-white px-6 pb-6 pt-4">
      <View className="mb-4 items-center">
        {/* Avatar with edit indicator */}
        <Pressable
          onPress={handleChangeAvatar}
          disabled={uploadingAvatar}
          className="relative mb-3">
          <View className="h-24 w-24 overflow-hidden rounded-full bg-blue-100">
            {uploadingAvatar ? (
              <View className="flex-1 items-center justify-center">
                <ActivityIndicator size="large" color="#3B82F6" />
              </View>
            ) : profile?.avatar_url ? (
              <Image
                source={{ uri: profile.avatar_url }}
                style={{ width: 96, height: 96 }}
                resizeMode="cover"
              />
            ) : (
              <View className="flex-1 items-center justify-center">
                <Ionicons name="person" size={48} color="#3B82F6" />
              </View>
            )}
          </View>

          {/* Edit indicator - Pen icon */}
          {!uploadingAvatar && (
            <View className="absolute bottom-0 right-0 rounded-full bg-blue-500 p-2 shadow-sm">
              <Ionicons name="pencil" size={14} color="white" />
            </View>
          )}
        </Pressable>

        <Text className="mb-1 text-2xl font-bold text-gray-900">
          {profile?.full_name || "Book Lover"}
        </Text>
        <Text className="mb-3 text-base text-gray-600">
          @{profile?.username || "reader"}
        </Text>

        <View className="mb-4 flex-row items-center justify-center gap-2">
          <View className="items-center">
            {isLoading ? (
              <ActivityIndicator size="small" color="#3B82F6" />
            ) : (
              <Text className="text-2xl font-bold text-gray-900">
                {stats?.readCount || 0}
              </Text>
            )}
            <Text className="text-sm text-gray-600">Books Read</Text>
          </View>
          <View className="h-8 w-px bg-gray-300" />
          <View className="items-center">
            {isLoading ? (
              <ActivityIndicator size="small" color="#3B82F6" />
            ) : (
              <Text className="text-2xl font-bold text-gray-900">
                {stats?.readingCount || 0}
              </Text>
            )}
            <Text className="text-sm text-gray-600">Reading</Text>
          </View>
          <View className="h-8 w-px bg-gray-300" />
          <View className="items-center">
            {isLoading ? (
              <ActivityIndicator size="small" color="#3B82F6" />
            ) : (
              <Text className="text-2xl font-bold text-gray-900">
                {stats?.wishlistCount || 0}
              </Text>
            )}
            <Text className="text-sm text-gray-600">Wishlist</Text>
          </View>
        </View>

        {profile?.bio && (
          <View className="mb-4 w-full rounded-lg bg-gray-50 p-4">
            <Text className="text-center text-base text-gray-700">
              {profile.bio}
            </Text>
          </View>
        )}

        <View className="flex-row items-center gap-4">
          {profile?.location && (
            <View className="flex-row items-center">
              <Ionicons name="location-outline" size={16} color="#6B7280" />
              <Text className="ml-1 text-sm text-gray-600">
                {profile.location}
              </Text>
            </View>
          )}
          <View className="flex-row items-center">
            <Ionicons name="calendar-outline" size={16} color="#6B7280" />
            <Text className="ml-1 text-sm text-gray-600">
              Joined {memberSince}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
