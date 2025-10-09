import { FormInput } from "@/components/FormInput";
import { useAuthActions } from "@/hooks/useAuthActions";
import {
  validateEmail,
  validatePassword,
  validatePasswordMatch,
} from "@/utils/validation";
import { Ionicons } from "@expo/vector-icons";
import { Link, router } from "expo-router";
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

export default function RegisterScreen() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const { signUp, isLoading, error, clearError, getErrorMessage } =
    useAuthActions();

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.isValid) {
      errors.email = emailValidation.error!;
    }

    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.isValid) {
      errors.password = passwordValidation.error!;
    }

    const passwordMatchValidation = validatePasswordMatch(
      formData.password,
      formData.confirmPassword
    );
    if (!passwordMatchValidation.isValid) {
      errors.confirmPassword = passwordMatchValidation.error!;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;

    const success = await signUp(formData.email.trim(), formData.password);
    if (success) {
      setRegistrationComplete(true);
    } else if (error) {
      Alert.alert("Registration Failed", getErrorMessage(error));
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

  const resetForm = () => {
    setRegistrationComplete(false);
    setFormData({ email: "", password: "", confirmPassword: "" });
    setFieldErrors({});
    clearError();
  };

  if (registrationComplete) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center px-6">
          <View className="mb-10 items-center">
            <View className="mb-6 h-24 w-24 items-center justify-center rounded-full bg-green-100">
              <Ionicons name="checkmark-circle" size={60} color="#10B981" />
            </View>
            <Text className="mb-4 text-2xl font-bold text-gray-900">
              Check Your Email
            </Text>
            <Text className="mb-4 text-center text-base text-gray-600">
              We&apos;ve sent a verification link to{"\n"}
              <Text className="font-semibold text-blue-500">
                {formData.email}
              </Text>
            </Text>
            <Text className="text-center text-sm leading-5 text-gray-500">
              Please click the link in your email to verify your account. After
              verification, you can sign in with your credentials.
            </Text>
          </View>

          <View className="gap-3">
            <TouchableOpacity
              className="items-center rounded-lg bg-blue-500 px-4 py-4"
              onPress={() => router.replace("/login")}>
              <Text className="text-base font-semibold text-white">
                Go to Sign In
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="items-center px-4 py-4"
              onPress={resetForm}>
              <Text className="text-base text-blue-500">
                Use Different Email
              </Text>
            </TouchableOpacity>
          </View>

          <View className="mt-8 items-center">
            <Text className="text-xs text-gray-400">
              Didn&apos;t receive the email? Check your spam folder
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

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
            <View className="mb-10 items-center">
              <Image
                source={require("@/assets/images/icon.png")}
                style={{ width: 80, height: 80, borderRadius: 40 }}
                resizeMode="cover"
              />
              <Text className="mb-2 text-3xl font-bold text-gray-900">
                Create Account
              </Text>
              <Text className="text-center text-base text-gray-600">
                Join Bookworm today
              </Text>
            </View>

            <View className="mb-8">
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
                placeholder="Create a strong password"
                value={formData.password}
                onChangeText={(value) => handleFieldChange("password", value)}
                isPassword
                autoComplete="new-password"
                editable={!isLoading}
                error={fieldErrors.password}
              />

              <FormInput
                label="Confirm Password"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChangeText={(value) =>
                  handleFieldChange("confirmPassword", value)
                }
                isPassword
                autoComplete="new-password"
                editable={!isLoading}
                error={fieldErrors.confirmPassword}
              />

              <TouchableOpacity
                className={`mt-2 flex-row items-center justify-center rounded-lg bg-blue-500 px-4 py-4 ${
                  isLoading ? "opacity-50" : ""
                }`}
                onPress={handleSignUp}
                disabled={isLoading}>
                {isLoading && (
                  <ActivityIndicator
                    size="small"
                    color="white"
                    className="mr-2"
                  />
                )}
                <Text className="text-base font-semibold text-white">
                  Create Account
                </Text>
              </TouchableOpacity>
            </View>

            <View className="flex-row items-center justify-center">
              <Text className="text-base text-gray-600">
                Already have an account?{" "}
              </Text>
              <Link href="/login" asChild>
                <TouchableOpacity disabled={isLoading}>
                  <Text className="text-base font-medium text-blue-500">
                    Sign In
                  </Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
