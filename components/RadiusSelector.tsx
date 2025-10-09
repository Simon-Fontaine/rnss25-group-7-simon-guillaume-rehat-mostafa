import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";

interface RadiusSelectorProps {
  currentRadius: number;
  onRadiusChange: (radius: number) => void;
}

const RADIUS_OPTIONS = [1, 2, 5, 10, 15, 25, 100, 200, 10000];

export function RadiusSelector({
  currentRadius,
  onRadiusChange,
}: RadiusSelectorProps) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <TouchableOpacity
        onPress={() => setShowModal(true)}
        className="flex-row items-center rounded-lg bg-white/90 px-3 py-2 shadow-sm">
        <Ionicons name="resize-outline" size={16} color="#6B7280" />
        <Text className="ml-2 text-sm text-gray-700">{currentRadius}km</Text>
      </TouchableOpacity>

      <Modal
        visible={showModal}
        animationType="slide"
        presentationStyle="pageSheet">
        <View className="flex-1 bg-white">
          <View className="flex-row items-center justify-between border-b border-gray-200 px-6 py-4">
            <Text className="text-lg font-semibold text-gray-900">
              Search Radius
            </Text>
            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <View className="p-6">
            <Text className="mb-6 text-gray-600">
              Choose how far to search for book boxes around your location
            </Text>

            <View className="gap-3">
              {RADIUS_OPTIONS.map((radius) => (
                <TouchableOpacity
                  key={radius}
                  onPress={() => {
                    onRadiusChange(radius);
                    setShowModal(false);
                  }}
                  className={`flex-row items-center justify-between rounded-lg border-2 p-4 ${
                    currentRadius === radius
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 bg-white"
                  }`}>
                  <Text
                    className={`text-lg ${
                      currentRadius === radius
                        ? "font-semibold text-blue-600"
                        : "text-gray-700"
                    }`}>
                    {radius} km
                  </Text>
                  {currentRadius === radius && (
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color="#3B82F6"
                    />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
