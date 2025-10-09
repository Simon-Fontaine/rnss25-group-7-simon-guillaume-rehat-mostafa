import { BookBoxBook, NearbyBox } from "@/api/bookBoxes";
import { AddBookToBoxModal } from "@/components/BookBoxModals/AddBookToBoxModal";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useAuth } from "@/contexts/AuthContext";
import {
  useBoxBooks,
  useRemoveBookFromBox,
  useTakeBookFromBox,
} from "@/hooks/useBookBoxes";
import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface BoxDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  box: NearbyBox | null;
  onEdit?: () => void;
}

export function BoxDetailsModal({
  visible,
  onClose,
  box,
  onEdit,
}: BoxDetailsModalProps) {
  const { profile } = useAuth();
  const {
    data: books = [],
    isLoading,
    refetch,
    isRefetching,
  } = useBoxBooks(box?.id || "", {
    enabled: !!box?.id && visible, // Only fetch when modal is visible
  });
  const takeBookMutation = useTakeBookFromBox();
  const removeBookMutation = useRemoveBookFromBox();
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [processingBookId, setProcessingBookId] = useState<string | null>(null);

  // Refetch data when modal becomes visible
  useEffect(() => {
    if (visible && box?.id) {
      refetch();
    }
  }, [visible, box?.id, refetch]);

  const handleAddBookSuccess = useCallback(() => {
    // Refetch books after successful addition
    refetch();
  }, [refetch]);

  const handleTakeBook = useCallback(
    (bookBoxBook: BookBoxBook) => {
      if (!box) return;

      Alert.alert(
        "Take Book",
        `Are you sure you want to take "${bookBoxBook.books.title}"?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Take Book",
            onPress: async () => {
              try {
                setProcessingBookId(bookBoxBook.id);
                await takeBookMutation.mutateAsync({
                  bookBoxBookId: bookBoxBook.id,
                  boxId: box.id,
                });
              } catch (error) {
                console.error("Error taking book:", error);
                Alert.alert("Error", "Failed to take book. Please try again.");
              } finally {
                setProcessingBookId(null);
              }
            },
          },
        ]
      );
    },
    [takeBookMutation, box]
  );

  const handleRemoveBook = useCallback(
    (bookBoxBook: BookBoxBook) => {
      if (!box) return;

      Alert.alert(
        "Remove Book",
        `Are you sure you want to remove "${bookBoxBook.books.title}" from this box?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Remove",
            style: "destructive",
            onPress: async () => {
              try {
                setProcessingBookId(bookBoxBook.id);
                await removeBookMutation.mutateAsync({
                  bookBoxBookId: bookBoxBook.id,
                  boxId: box.id,
                });
              } catch (error) {
                console.error("Error removing book:", error);
                Alert.alert(
                  "Error",
                  "Failed to remove book. Please try again."
                );
              } finally {
                setProcessingBookId(null);
              }
            },
          },
        ]
      );
    },
    [removeBookMutation, box]
  );

  const handleContactPress = useCallback(async () => {
    if (!box?.contact_info) return;

    // Check if it's an email
    if (box.contact_info.includes("@")) {
      const emailUrl = `mailto:${box.contact_info}`;
      try {
        await Linking.openURL(emailUrl);
      } catch (error) {
        Alert.alert("Error", "Cannot open email client");
      }
      return;
    }

    // Check if it's a phone number (simple check)
    const phoneRegex = /[\d\s\-\+\(\)]+/;
    if (phoneRegex.test(box.contact_info)) {
      const phoneUrl = `tel:${box.contact_info.replace(/[^\d]/g, "")}`;
      try {
        await Linking.openURL(phoneUrl);
      } catch (error) {
        Alert.alert("Error", "Cannot open phone dialer");
      }
      return;
    }

    // If it's neither email nor phone, just show it in an alert
    Alert.alert("Contact Info", box.contact_info);
  }, [box?.contact_info]);

  const getConditionColor = useCallback((condition: string | null) => {
    switch (condition) {
      case "excellent":
        return "#10B981";
      case "good":
        return "#3B82F6";
      case "fair":
        return "#F59E0B";
      case "poor":
        return "#EF4444";
      default:
        return "#6B7280";
    }
  }, []);

  const getConditionBgColor = useCallback((condition: string | null) => {
    switch (condition) {
      case "excellent":
        return "#F0FDF4";
      case "good":
        return "#EFF6FF";
      case "fair":
        return "#FFFBEB";
      case "poor":
        return "#FEF2F2";
      default:
        return "#F9FAFB";
    }
  }, []);

  if (!box) return null;

  const isOwner = profile?.username === box.creator_username;

  return (
    <ErrorBoundary>
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={onClose}>
        <SafeAreaView className="flex-1 bg-white">
          <View className="flex-row items-center justify-between border-b border-gray-200 px-6 py-4">
            <Text className="flex-1 text-lg font-semibold text-gray-900">
              {box.name}
            </Text>
            {isOwner && onEdit && (
              <TouchableOpacity onPress={onEdit} className="mr-3">
                <Ionicons name="create-outline" size={24} color="#6B7280" />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView
            className="flex-1"
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={refetch}
                tintColor="#3B82F6"
                colors={["#3B82F6"]}
              />
            }>
            {/* Box Info */}
            <View className="border-b border-gray-200 px-6 py-4">
              <View className="mb-3 flex-row items-center">
                <Ionicons name="location" size={16} color="#6B7280" />
                <Text className="ml-2 text-sm text-gray-600">
                  {box.address || "Address not available"}
                </Text>
              </View>

              {box.distance_km !== undefined && box.distance_km !== null && (
                <View className="mb-3 flex-row items-center">
                  <Ionicons name="navigate" size={16} color="#6B7280" />
                  <Text className="ml-2 text-sm text-gray-600">
                    {box.distance_km.toFixed(1)} km away
                  </Text>
                </View>
              )}

              {box.access_hours && (
                <View className="mb-3 flex-row items-center">
                  <Ionicons name="time" size={16} color="#6B7280" />
                  <Text className="ml-2 text-sm text-gray-600">
                    {box.access_hours}
                  </Text>
                </View>
              )}

              {box.contact_info && (
                <TouchableOpacity
                  onPress={handleContactPress}
                  className="mb-3 flex-row items-center">
                  <Ionicons name="mail" size={16} color="#6B7280" />
                  <Text className="ml-2 text-sm text-blue-600 underline">
                    {box.contact_info}
                  </Text>
                </TouchableOpacity>
              )}

              {box.description && (
                <Text className="mb-3 text-gray-700">{box.description}</Text>
              )}

              {box.rules && (
                <View className="mb-3 rounded-lg bg-yellow-50 p-3">
                  <View className="mb-2 flex-row items-center">
                    <Ionicons
                      name="information-circle"
                      size={16}
                      color="#F59E0B"
                    />
                    <Text className="ml-2 text-sm font-medium text-yellow-800">
                      Box Rules
                    </Text>
                  </View>
                  <Text className="text-sm text-yellow-700">{box.rules}</Text>
                </View>
              )}

              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-gray-600">
                  By {box.creator_username || "Unknown"}
                </Text>
                {box.is_verified && (
                  <View className="flex-row items-center">
                    <Ionicons
                      name="checkmark-circle"
                      size={16}
                      color="#10B981"
                    />
                    <Text className="ml-1 text-sm text-green-600">
                      Verified
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Books Section */}
            <View className="px-6 py-4">
              <View className="mb-4 flex-row items-center justify-between">
                <Text className="text-lg font-semibold text-gray-900">
                  Available Books ({books.filter((b) => b.is_available).length})
                </Text>
                <TouchableOpacity
                  onPress={() => setShowAddBookModal(true)}
                  className="rounded-lg bg-blue-500 px-4 py-2">
                  <Text className="font-medium text-white">Add Book</Text>
                </TouchableOpacity>
              </View>

              {isLoading ? (
                <View className="py-8">
                  <ActivityIndicator size="large" color="#3B82F6" />
                </View>
              ) : books.length === 0 ? (
                <View className="items-center py-8">
                  <Ionicons name="book-outline" size={48} color="#9CA3AF" />
                  <Text className="mt-2 text-gray-500">No books available</Text>
                  <TouchableOpacity
                    onPress={() => setShowAddBookModal(true)}
                    className="mt-4 rounded-lg bg-blue-500 px-6 py-3">
                    <Text className="font-medium text-white">
                      Be the first to add a book!
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View className="gap-3">
                  {books
                    .filter((book) => book.is_available)
                    .map((bookBoxBook) => (
                      <View
                        key={bookBoxBook.id}
                        className="flex-row rounded-lg bg-gray-50 p-4">
                        <View className="mr-3 h-16 w-12 overflow-hidden rounded bg-gray-200">
                          {bookBoxBook.books.thumbnail_url ? (
                            <Image
                              source={{ uri: bookBoxBook.books.thumbnail_url }}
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
                            {bookBoxBook.books.title}
                          </Text>
                          {bookBoxBook.books.authors &&
                            bookBoxBook.books.authors.length > 0 && (
                              <Text className="mb-2 text-sm text-gray-600">
                                by {bookBoxBook.books.authors.join(", ")}
                              </Text>
                            )}

                          <View className="flex-row items-center justify-between">
                            <View className="flex-row items-center">
                              {bookBoxBook.condition && (
                                <View
                                  className="rounded-full px-2 py-1"
                                  style={{
                                    backgroundColor: getConditionBgColor(
                                      bookBoxBook.condition
                                    ),
                                  }}>
                                  <Text
                                    className="text-xs font-medium"
                                    style={{
                                      color: getConditionColor(
                                        bookBoxBook.condition
                                      ),
                                    }}>
                                    {bookBoxBook.condition}
                                  </Text>
                                </View>
                              )}
                            </View>

                            <View className="flex-row gap-2">
                              {isOwner && (
                                <TouchableOpacity
                                  onPress={() => handleRemoveBook(bookBoxBook)}
                                  className="rounded-lg bg-red-500 px-3 py-1"
                                  disabled={
                                    processingBookId === bookBoxBook.id
                                  }>
                                  {processingBookId === bookBoxBook.id &&
                                  removeBookMutation.isPending ? (
                                    <ActivityIndicator
                                      size="small"
                                      color="white"
                                    />
                                  ) : (
                                    <Text className="text-sm font-medium text-white">
                                      Remove
                                    </Text>
                                  )}
                                </TouchableOpacity>
                              )}
                              <TouchableOpacity
                                onPress={() => handleTakeBook(bookBoxBook)}
                                className="rounded-lg bg-green-500 px-3 py-1"
                                disabled={processingBookId === bookBoxBook.id}>
                                {processingBookId === bookBoxBook.id &&
                                takeBookMutation.isPending ? (
                                  <ActivityIndicator
                                    size="small"
                                    color="white"
                                  />
                                ) : (
                                  <Text className="text-sm font-medium text-white">
                                    Take
                                  </Text>
                                )}
                              </TouchableOpacity>
                            </View>
                          </View>

                          {bookBoxBook.notes && (
                            <Text className="mt-2 text-xs italic text-gray-500">
                              &quot;{bookBoxBook.notes}&quot;
                            </Text>
                          )}
                        </View>
                      </View>
                    ))}
                </View>
              )}
            </View>
          </ScrollView>
        </SafeAreaView>

        <AddBookToBoxModal
          visible={showAddBookModal}
          onClose={() => setShowAddBookModal(false)}
          boxId={box.id}
          boxName={box.name}
          onSuccess={handleAddBookSuccess}
        />
      </Modal>
    </ErrorBoundary>
  );
}
