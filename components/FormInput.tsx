import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from "react-native";

interface FormInputProps extends TextInputProps {
  label: string;
  error?: string;
  isPassword?: boolean;
  helperText?: string;
}

export function FormInput({
  label,
  error,
  isPassword,
  helperText,
  multiline,
  numberOfLines = 1,
  ...props
}: FormInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View className="mb-5">
      <Text className="mb-2 text-base font-medium text-gray-900">{label}</Text>
      <View className="relative">
        <TextInput
          className={`rounded-lg border bg-gray-50 px-4 py-4 text-base ${
            multiline ? "text-top min-h-[100px]" : ""
          } ${isPassword && !multiline ? "pr-12" : ""} ${
            error
              ? "border-red-500"
              : isFocused
                ? "border-blue-500"
                : "border-gray-300"
          }`}
          placeholderTextColor="#9CA3AF"
          secureTextEntry={isPassword && !showPassword}
          multiline={multiline}
          numberOfLines={numberOfLines}
          textAlignVertical={multiline ? "top" : "center"}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        {isPassword && !multiline && (
          <TouchableOpacity
            className="absolute right-4 top-4"
            onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? "eye-off" : "eye"}
              size={24}
              color="#6B7280"
            />
          </TouchableOpacity>
        )}
      </View>
      {helperText && !error && (
        <Text className="mt-1 text-sm text-gray-500">{helperText}</Text>
      )}
      {error && <Text className="mt-1 text-sm text-red-500">{error}</Text>}
    </View>
  );
}
