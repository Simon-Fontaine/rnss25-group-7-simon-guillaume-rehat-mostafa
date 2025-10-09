import { FormInput } from "@/components/FormInput";
import { useAuth } from "@/contexts/AuthContext";
import { ProfileCreateData } from "@/types/profile.types";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function OnboardingScreen() {
  const { completeOnboarding, user, isLoading } = useAuth();
  const [formData, setFormData] = useState<ProfileCreateData>({
    username: "",
    full_name: "",
    bio: "",
    location: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.username.trim()) {
      errors.username = "Username is required";
    } else if (formData.username.length < 3) {
      errors.username = "Username must be at least 3 characters";
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      errors.username =
        "Username can only contain letters, numbers, and underscores";
    }

    if (!formData.full_name?.trim()) {
      errors.full_name = "Full name is required";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleComplete = async () => {
    if (!validateForm()) return;

    try {
      await completeOnboarding({
        username: formData.username.trim().toLowerCase(),
        full_name: formData.full_name?.trim(),
        bio: formData.bio?.trim(),
        location: formData.location?.trim(),
      });
      router.replace("/home");
    } catch (error: any) {
      console.error("Onboarding error:", error);
      const message = error.message?.includes("duplicate key")
        ? "This username is already taken. Please choose another."
        : "Failed to complete setup. Please try again.";
      Alert.alert("Setup Failed", message);
    }
  };

  const handleFieldChange = (field: keyof ProfileCreateData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear field error when user starts typing
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View className="flex-1 px-6 py-8">
            <View className="mb-10 items-center">
              <View className="mb-6 h-20 w-20 items-center justify-center rounded-full bg-blue-100">
                <Ionicons name="person-add" size={40} color="#3B82F6" />
              </View>
              <Text className="mb-2 text-3xl font-bold text-gray-900">
                Complete Your Profile
              </Text>
              <Text className="text-center text-base text-gray-600">
                Let&apos;s set up your Book Worm profile
              </Text>
            </View>

            <View className="mb-8 space-y-4">
              <FormInput
                label="Username"
                placeholder="Choose a unique username"
                value={formData.username}
                onChangeText={(value) => handleFieldChange("username", value)}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isLoading}
                error={fieldErrors.username}
                helperText="This will be your unique identifier"
              />

              <FormInput
                label="Full Name"
                placeholder="Enter your full name"
                value={formData.full_name}
                onChangeText={(value) => handleFieldChange("full_name", value)}
                autoCapitalize="words"
                editable={!isLoading}
                error={fieldErrors.full_name}
              />

              <FormInput
                label="Bio (Optional)"
                placeholder="Tell us about yourself"
                value={formData.bio}
                onChangeText={(value) => handleFieldChange("bio", value)}
                multiline
                numberOfLines={3}
                editable={!isLoading}
                error={fieldErrors.bio}
                maxLength={200}
              />

              <FormInput
                label="Location (Optional)"
                placeholder="Where are you located?"
                value={formData.location}
                onChangeText={(value) => handleFieldChange("location", value)}
                autoCapitalize="words"
                editable={!isLoading}
                error={fieldErrors.location}
              />

              <TouchableOpacity
                className={`mt-6 flex-row items-center justify-center rounded-lg bg-blue-500 px-4 py-4 ${
                  isLoading ? "opacity-50" : ""
                }`}
                onPress={handleComplete}
                disabled={isLoading}>
                {isLoading && (
                  <ActivityIndicator
                    size="small"
                    color="white"
                    className="mr-2"
                  />
                )}
                <Text className="text-base font-semibold text-white">
                  Complete Setup
                </Text>
              </TouchableOpacity>
            </View>

            <View className="items-center">
              <Text className="text-center text-sm text-gray-500">
                Welcome to Book Worm, {user?.email}
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
