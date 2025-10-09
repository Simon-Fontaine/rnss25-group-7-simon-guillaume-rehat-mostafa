import { FormInput } from "@/components/FormInput";
import { useAuthActions } from "@/hooks/useAuthActions";
import { validateEmail } from "@/utils/validation";
import { Link } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const { signIn, isLoading, error, clearError, getErrorMessage } =
    useAuthActions();

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.isValid) {
      errors.email = emailValidation.error!;
    }

    if (!formData.password.trim()) {
      errors.password = "Password is required";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSignIn = async () => {
    if (!validateForm()) return;

    const success = await signIn(formData.email.trim(), formData.password);
    if (!success && error) {
      Alert.alert("Sign In Failed", getErrorMessage(error));
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear field error when user starts typing
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
    if (error) clearError();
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
          <View className="flex-1 justify-center px-6 py-8">
            <View className="mb-12 items-center">
              <Image
                source={require("@/assets/images/icon.png")}
                style={{ width: 80, height: 80 }}
                resizeMode="cover"
              />
              <Text className="mb-2 text-3xl font-bold text-gray-900">
                Welcome Back
              </Text>
              <Text className="text-center text-base text-gray-600">
                Sign in to continue reading
              </Text>
            </View>

            <View className="mb-8 space-y-4">
              <FormInput
                label="Email"
                placeholder="Enter your email"
                value={formData.email}
                onChangeText={(value) => handleFieldChange("email", value)}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                editable={!isLoading}
                error={fieldErrors.email}
              />

              <FormInput
                label="Password"
                placeholder="Enter your password"
                value={formData.password}
                onChangeText={(value) => handleFieldChange("password", value)}
                isPassword
                autoComplete="password"
                editable={!isLoading}
                error={fieldErrors.password}
              />

              <TouchableOpacity
                className={`mt-6 flex-row items-center justify-center rounded-lg bg-blue-500 px-4 py-4 ${
                  isLoading ? "opacity-50" : ""
                }`}
                onPress={handleSignIn}
                disabled={isLoading}>
                {isLoading && (
                  <ActivityIndicator
                    size="small"
                    color="white"
                    className="mr-2"
                  />
                )}
                <Text className="text-base font-semibold text-white">
                  Sign In
                </Text>
              </TouchableOpacity>
            </View>

            <View className="items-center">
              <View className="mb-4 h-px w-full bg-gray-200" />
              <View className="flex-row items-center">
                <Text className="text-base text-gray-600">
                  Don&apos;t have an account?{" "}
                </Text>
                <Link href="/register" asChild>
                  <TouchableOpacity disabled={isLoading}>
                    <Text className="text-base font-medium text-blue-500">
                      Sign Up
                    </Text>
                  </TouchableOpacity>
                </Link>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
