import { useAddBookToBox } from "@/hooks/useBookBoxes";
import { useAllUserBooks } from "@/hooks/useBooks";
import { Tables } from "@/types/database.types";
import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type UserBook = Tables<"user_books"> & {
  book: Tables<"books">;
};

interface AddBookToBoxModalProps {
  visible: boolean;
  onClose: () => void;
  boxId: string;
  boxName: string;
  onSuccess?: () => void;
}

const CONDITION_OPTIONS = [
  { value: "excellent", label: "Excellent", color: "#10B981" },
  { value: "good", label: "Good", color: "#3B82F6" },
  { value: "fair", label: "Fair", color: "#F59E0B" },
  { value: "poor", label: "Poor", color: "#EF4444" },
] as const;

export function AddBookToBoxModal({
  visible,
  onClose,
  boxId,
  boxName,
  onSuccess,
}: AddBookToBoxModalProps) {
  const { data: userBooks = [], isLoading } = useAllUserBooks();
  const addBookMutation = useAddBookToBox();
  const [selectedBooks, setSelectedBooks] = useState<Set<string>>(new Set());
  const [selectedConditions, setSelectedConditions] = useState<
    Record<string, "excellent" | "good" | "fair" | "poor">
  >({});
  const [isAdding, setIsAdding] = useState(false);

  const handleClose = useCallback(() => {
    // Reset state when closing
    setSelectedBooks(new Set());
    setSelectedConditions({});
    setIsAdding(false);
    onClose();
  }, [onClose]);

  const handleBookToggle = useCallback((bookId: string) => {
    setSelectedBooks((prev) => {
      const newSelected = new Set(prev);
      if (newSelected.has(bookId)) {
        newSelected.delete(bookId);
        setSelectedConditions((conditions) => {
          const newConditions = { ...conditions };
          delete newConditions[bookId];
          return newConditions;
        });
      } else {
        newSelected.add(bookId);
        setSelectedConditions((conditions) => ({
          ...conditions,
          [bookId]: "good",
        }));
      }
      return newSelected;
    });
  }, []);

  const handleConditionChange = useCallback(
    (bookId: string, condition: "excellent" | "good" | "fair" | "poor") => {
      setSelectedConditions((prev) => ({ ...prev, [bookId]: condition }));
    },
    []
  );

  const handleAddBooks = async () => {
    if (selectedBooks.size === 0) return;

    setIsAdding(true);
    const bookIds = Array.from(selectedBooks);
    let successCount = 0;
    let errorCount = 0;

    try {
      // Process books in parallel but limit concurrency
      const batchSize = 3;
      for (let i = 0; i < bookIds.length; i += batchSize) {
        const batch = bookIds.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async (bookId) => {
            try {
              await addBookMutation.mutateAsync({
                boxId,
                bookId,
                condition: selectedConditions[bookId] || "good",
              });
              successCount++;
            } catch (error) {
              console.error(`Error adding book ${bookId}:`, error);
              errorCount++;
            }
          })
        );
      }

      if (successCount > 0) {
        Alert.alert(
          "Success",
          `${successCount} book${successCount > 1 ? "s" : ""} added to box${
            errorCount > 0 ? ` (${errorCount} failed)` : ""
          }`
        );
        onSuccess?.(); // Call success callback
        handleClose();
      } else {
        Alert.alert("Error", "Failed to add books to box");
      }
    } catch (error) {
      console.error("Error adding books to box:", error);
      Alert.alert("Error", "An unexpected error occurred");
    } finally {
      setIsAdding(false);
    }
  };

  const renderBookItem = useCallback(
    ({ item }: { item: UserBook }) => {
      const isSelected = selectedBooks.has(item.book.id);
      const condition = selectedConditions[item.book.id] || "good";

      return (
        <View className="mb-3 rounded-lg bg-gray-50 p-4">
          <TouchableOpacity
            className="flex-row items-center"
            onPress={() => handleBookToggle(item.book.id)}
            disabled={isAdding}>
            <View className="mr-3 h-16 w-12 overflow-hidden rounded bg-gray-200">
              {item.book.thumbnail_url ? (
                <Image
                  source={{ uri: item.book.thumbnail_url }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="flex-1 items-center justify-center">
                  <Ionicons name="book" size={20} color="#6B7280" />
                </View>
              )}
            </View>

            <View className="flex-1">
              <Text className="mb-1 font-semibold text-gray-900">
                {item.book.title}
              </Text>
              {item.book.authors && item.book.authors.length > 0 && (
                <Text className="text-sm text-gray-600">
                  by {item.book.authors.join(", ")}
                </Text>
              )}
            </View>

            <View
              className={`h-6 w-6 items-center justify-center rounded-full border-2 ${
                isSelected
                  ? "border-blue-500 bg-blue-500"
                  : "border-gray-300 bg-white"
              }`}>
              {isSelected && (
                <Ionicons name="checkmark" size={16} color="white" />
              )}
            </View>
          </TouchableOpacity>

          {isSelected && (
            <View className="mt-3 border-t border-gray-200 pt-3">
              <Text className="mb-2 text-sm font-medium text-gray-700">
                Condition:
              </Text>
              <View className="flex-row gap-2">
                {CONDITION_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() =>
                      handleConditionChange(item.book.id, option.value)
                    }
                    disabled={isAdding}
                    className={`rounded-full px-3 py-1 ${
                      condition === option.value ? "bg-blue-100" : "bg-gray-100"
                    }`}>
                    <Text
                      className={`text-sm ${
                        condition === option.value
                          ? "text-blue-700"
                          : "text-gray-600"
                      }`}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>
      );
    },
    [
      selectedBooks,
      selectedConditions,
      isAdding,
      handleBookToggle,
      handleConditionChange,
    ]
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}>
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-row items-center justify-between border-b border-gray-200 px-6 py-4">
          <Text className="flex-1 text-lg font-semibold text-gray-900">
            Add Books to {boxName}
          </Text>
          <TouchableOpacity onPress={handleClose} disabled={isAdding}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : (
          <>
            <FlatList
              data={userBooks}
              renderItem={renderBookItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ padding: 16 }}
              extraData={selectedBooks}
              ListEmptyComponent={
                <View className="items-center py-20">
                  <Ionicons name="book-outline" size={64} color="#9CA3AF" />
                  <Text className="mt-4 text-gray-500">
                    No books in your library
                  </Text>
                  <Text className="mt-2 text-center text-sm text-gray-400">
                    Add books to your library first to share them in book boxes
                  </Text>
                </View>
              }
            />

            {selectedBooks.size > 0 && (
              <View className="border-t border-gray-200 bg-white p-4">
                <TouchableOpacity
                  onPress={handleAddBooks}
                  className="flex-row items-center justify-center rounded-lg bg-blue-500 px-6 py-4"
                  disabled={isAdding}>
                  {isAdding ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <>
                      <Text className="font-semibold text-white">
                        Add {selectedBooks.size} Book
                        {selectedBooks.size > 1 ? "s" : ""}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </SafeAreaView>
    </Modal>
  );
}
