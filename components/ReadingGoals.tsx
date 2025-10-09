import { useAuth } from "@/contexts/AuthContext";
import { useReadingGoal, useUpdateReadingGoal } from "@/hooks/useBooks";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ReadingGoals() {
  const { user } = useAuth();
  const currentYear = new Date().getFullYear();
  const { data: goalData, isLoading } = useReadingGoal(currentYear);
  const updateGoalMutation = useUpdateReadingGoal();

  const [showGoalModal, setShowGoalModal] = useState(false);
  const [targetBooks, setTargetBooks] = useState("");

  const goal = goalData?.goal;
  const currentBooksRead = goalData?.currentBooksRead || 0;

  const handleCreateOrUpdateGoal = async () => {
    if (!user || !targetBooks.trim()) return;

    const target = parseInt(targetBooks);
    if (isNaN(target) || target < 1) {
      Alert.alert("Invalid Goal", "Please enter a valid number of books");
      return;
    }

    try {
      await updateGoalMutation.mutateAsync({
        year: currentYear,
        targetBooks: target,
        currentBooks: currentBooksRead,
      });

      setShowGoalModal(false);
      setTargetBooks("");
    } catch (error) {
      console.error("Error saving reading goal:", error);
    }
  };

  const progress = goal ? (currentBooksRead / goal.target_books) * 100 : 0;
  const progressColor =
    progress >= 100 ? "#10B981" : progress >= 75 ? "#F59E0B" : "#3B82F6";

  if (isLoading) {
    return (
      <View className="rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 p-4">
        <ActivityIndicator size="small" color="#3B82F6" />
      </View>
    );
  }

  return (
    <>
      <View className="rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 p-4">
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-lg font-semibold text-gray-900">
            📖 {currentYear} Reading Goal
          </Text>
          <TouchableOpacity
            onPress={() => {
              setTargetBooks(goal?.target_books?.toString() || "");
              setShowGoalModal(true);
            }}>
            <Ionicons name="create-outline" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {goal ? (
          <>
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-2xl font-bold text-gray-900">
                {currentBooksRead} / {goal.target_books}
              </Text>
              <Text className="text-sm font-medium text-gray-600">
                {Math.round(progress)}% complete
              </Text>
            </View>

            {/* Progress Bar */}
            <View className="mb-2 h-3 w-full rounded-full bg-gray-200">
              <View
                className="h-3 rounded-full"
                style={{
                  width: `${Math.min(progress, 100)}%`,
                  backgroundColor: progressColor,
                }}
              />
            </View>

            <Text className="text-sm text-gray-600">
              {goal.target_books - currentBooksRead > 0
                ? `${goal.target_books - currentBooksRead} books to go!`
                : progress >= 100
                  ? "Goal achieved! 🎉"
                  : "Keep reading!"}
            </Text>
          </>
        ) : (
          <TouchableOpacity
            onPress={() => setShowGoalModal(true)}
            className="items-center rounded-lg border-2 border-dashed border-gray-300 py-6">
            <Ionicons name="add-circle-outline" size={32} color="#9CA3AF" />
            <Text className="mt-2 font-medium text-gray-600">
              Set Your {currentYear} Reading Goal
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Goal Modal */}
      <Modal
        visible={showGoalModal}
        animationType="slide"
        presentationStyle="pageSheet">
        <View className="flex-1 bg-white">
          <View className="flex-row items-center justify-between border-b border-gray-200 px-6 py-4">
            <Text className="text-lg font-semibold text-gray-900">
              {goal ? "Update" : "Set"} Reading Goal
            </Text>
            <TouchableOpacity onPress={() => setShowGoalModal(false)}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <View className="flex-1 px-6 py-4">
            <Text className="mb-4 text-base text-gray-700">
              How many books do you want to read in {currentYear}?
            </Text>

            <TextInput
              className="rounded-lg border border-gray-300 px-4 py-3 text-lg"
              placeholder="Enter number of books"
              value={targetBooks}
              onChangeText={setTargetBooks}
              keyboardType="numeric"
              autoFocus
            />

            <TouchableOpacity
              onPress={handleCreateOrUpdateGoal}
              className="mt-6 flex-row items-center justify-center rounded-lg bg-blue-500 px-6 py-4"
              disabled={!targetBooks.trim() || updateGoalMutation.isPending}>
              {updateGoalMutation.isPending && (
                <ActivityIndicator
                  size="small"
                  color="white"
                  className="mr-2"
                />
              )}
              <Text className="text-center text-lg font-semibold text-white">
                {goal ? "Update Goal" : "Set Goal"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}
