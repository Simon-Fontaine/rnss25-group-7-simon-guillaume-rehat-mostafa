import { UserBook } from "@/api/books";
import { useAuth } from "@/contexts/AuthContext";
import { useRemoveBook, useUpdateUserBook } from "@/hooks/useBooks";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const LIST_TYPES = [
  { value: "reading_list", label: "Currently Reading", icon: "book" },
  { value: "to_read", label: "Want to Read", icon: "bookmark" },
  { value: "read_list", label: "Read", icon: "checkmark-circle" },
  { value: "wishlist", label: "Wishlist", icon: "heart" },
];

interface BookActionsModalProps {
  visible: boolean;
  userBook: UserBook;
  onClose: () => void;
  onUpdate: () => void;
}

export function BookActionsModal({
  visible,
  userBook: initialUserBook,
  onClose,
  onUpdate,
}: BookActionsModalProps) {
  const { user } = useAuth();
  const updateMutation = useUpdateUserBook();
  const removeMutation = useRemoveBook();

  const [userBook, setUserBook] = useState(initialUserBook);
  const [rating, setRating] = useState(initialUserBook.rating || 0);
  const [notes, setNotes] = useState(initialUserBook.notes || "");
  const [currentPage, setCurrentPage] = useState(
    initialUserBook.current_page?.toString() || ""
  );

  useEffect(() => {
    setUserBook(initialUserBook);
    setRating(initialUserBook.rating || 0);
    setNotes(initialUserBook.notes || "");
    setCurrentPage(initialUserBook.current_page?.toString() || "");
  }, [initialUserBook, visible]);

  const handleUpdateListType = async (newListType: string) => {
    if (!user || newListType === userBook.list_type) return;

    const updates: any = {
      list_type: newListType,
    };

    if (newListType === "read_list" && !userBook.date_finished) {
      updates.date_finished = new Date().toISOString();
      updates.progress_percentage = 100;
      if (userBook.book.page_count) {
        updates.current_page = userBook.book.page_count;
      }
    }

    if (userBook.list_type === "read_list" && newListType !== "read_list") {
      updates.date_finished = null;
    }

    if (newListType === "reading_list" && !userBook.date_started) {
      updates.date_started = new Date().toISOString();
    }

    await updateMutation.mutateAsync({
      userBookId: userBook.id,
      updates,
    });

    setUserBook({ ...userBook, ...updates });
  };

  const handleUpdateRating = async () => {
    if (!user) return;

    await updateMutation.mutateAsync({
      userBookId: userBook.id,
      updates: { rating: rating || null },
    });

    setUserBook({ ...userBook, rating: rating || null });
  };

  const handleUpdateNotes = async () => {
    if (!user) return;

    await updateMutation.mutateAsync({
      userBookId: userBook.id,
      updates: { notes: notes.trim() || null },
    });

    setUserBook({ ...userBook, notes: notes.trim() || null });
  };

  const handleUpdateProgress = async () => {
    if (!user || !userBook.book.page_count) return;

    const pageNum = parseInt(currentPage);
    if (isNaN(pageNum) || pageNum < 0 || pageNum > userBook.book.page_count) {
      Alert.alert("Invalid Page", "Please enter a valid page number");
      return;
    }

    const progressPercentage = Math.round(
      (pageNum / userBook.book.page_count) * 100
    );

    const updates: any = {
      current_page: pageNum,
      progress_percentage: progressPercentage,
    };

    if (progressPercentage >= 100 && userBook.list_type === "reading_list") {
      updates.list_type = "read_list";
      updates.date_finished = new Date().toISOString();
    }

    await updateMutation.mutateAsync({
      userBookId: userBook.id,
      updates,
    });

    setUserBook({ ...userBook, ...updates });
  };

  const handleToggleFavorite = async () => {
    if (!user) return;

    const newFavoriteStatus = !userBook.is_favorite;

    await updateMutation.mutateAsync({
      userBookId: userBook.id,
      updates: { is_favorite: newFavoriteStatus },
    });

    setUserBook({ ...userBook, is_favorite: newFavoriteStatus });
  };

  const handleRemoveBook = async () => {
    Alert.alert(
      "Remove Book",
      "Are you sure you want to remove this book from your library?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            await removeMutation.mutateAsync(userBook.id);
            onClose();
          },
        },
      ]
    );
  };

  const loading = updateMutation.isPending || removeMutation.isPending;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet">
      <View className="flex-1 bg-gray-50">
        {/* Header */}
        <View className="flex-row items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <Text className="flex-1 text-lg font-semibold text-gray-900">
            Manage Book
          </Text>
          {loading && (
            <ActivityIndicator size="small" color="#3B82F6" className="mr-3" />
          )}
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1">
          {/* Book Info */}
          <View className="mb-4 bg-white px-6 py-4">
            <Text className="mb-1 text-lg font-semibold text-gray-900">
              {userBook.book.title}
            </Text>
            {userBook.book.authors && (
              <Text className="text-sm text-gray-600">
                by {userBook.book.authors.join(", ")}
              </Text>
            )}
          </View>

          {/* Change List Type */}
          <View className="mb-4 bg-white px-6 py-4">
            <Text className="mb-3 text-base font-medium text-gray-900">
              Move to List
            </Text>
            <View className="space-y-2">
              {LIST_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  className={`flex-row items-center rounded-lg p-3 ${
                    userBook.list_type === type.value
                      ? "bg-blue-50"
                      : "bg-gray-50"
                  }`}
                  onPress={() => handleUpdateListType(type.value)}
                  disabled={loading}>
                  <Ionicons
                    name={type.icon as any}
                    size={20}
                    color={
                      userBook.list_type === type.value ? "#3B82F6" : "#6B7280"
                    }
                  />
                  <Text
                    className={`ml-3 flex-1 font-medium ${
                      userBook.list_type === type.value
                        ? "text-blue-600"
                        : "text-gray-700"
                    }`}>
                    {type.label}
                  </Text>
                  {userBook.list_type === type.value && (
                    <Ionicons name="checkmark" size={16} color="#3B82F6" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Rating */}
          <View className="mb-4 bg-white px-6 py-4">
            <Text className="mb-3 text-base font-medium text-gray-900">
              Your Rating
            </Text>
            <View className="mb-3 flex-row items-center">
              {Array.from({ length: 5 }).map((_, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => setRating(i + 1)}
                  className="mr-2"
                  disabled={loading}>
                  <Ionicons
                    name={i < rating ? "star" : "star-outline"}
                    size={32}
                    color="#F59E0B"
                  />
                </TouchableOpacity>
              ))}
              {rating > 0 && (
                <TouchableOpacity
                  onPress={() => setRating(0)}
                  className="ml-auto rounded-lg bg-gray-100 px-3 py-1"
                  disabled={loading}>
                  <Text className="text-sm text-gray-600">Clear</Text>
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity
              onPress={handleUpdateRating}
              className="rounded-lg bg-blue-500 px-4 py-2"
              disabled={loading}>
              <Text className="text-center font-medium text-white">
                Save Rating
              </Text>
            </TouchableOpacity>
          </View>

          {/* Progress (for currently reading) */}
          {userBook.list_type === "reading_list" &&
            userBook.book.page_count && (
              <View className="mb-4 bg-white px-6 py-4">
                <Text className="mb-3 text-base font-medium text-gray-900">
                  Reading Progress
                </Text>
                <View className="mb-3 flex-row items-center">
                  <TextInput
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2"
                    placeholder={`Current page (of ${userBook.book.page_count})`}
                    value={currentPage}
                    onChangeText={setCurrentPage}
                    keyboardType="numeric"
                    editable={!loading}
                  />
                  <Text className="ml-3 text-sm text-gray-600">
                    / {userBook.book.page_count}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={handleUpdateProgress}
                  className="rounded-lg bg-blue-500 px-4 py-2"
                  disabled={loading}>
                  <Text className="text-center font-medium text-white">
                    Update Progress
                  </Text>
                </TouchableOpacity>
              </View>
            )}

          {/* Notes */}
          <View className="mb-4 bg-white px-6 py-4">
            <Text className="mb-3 text-base font-medium text-gray-900">
              Your Notes
            </Text>
            <TextInput
              className="mb-3 min-h-[100px] rounded-lg border border-gray-300 px-3 py-2"
              placeholder="Add your thoughts about this book..."
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!loading}
            />
            <TouchableOpacity
              onPress={handleUpdateNotes}
              className="rounded-lg bg-blue-500 px-4 py-2"
              disabled={loading}>
              <Text className="text-center font-medium text-white">
                Save Notes
              </Text>
            </TouchableOpacity>
          </View>

          {/* Other Actions */}
          <View className="mb-6 bg-white px-6 py-4">
            <TouchableOpacity
              onPress={handleToggleFavorite}
              className="mb-3 flex-row items-center rounded-lg bg-gray-50 p-3"
              disabled={loading}>
              <Ionicons
                name={userBook.is_favorite ? "heart" : "heart-outline"}
                size={20}
                color="#EF4444"
              />
              <Text className="ml-3 font-medium text-gray-700">
                {userBook.is_favorite
                  ? "Remove from Favorites"
                  : "Add to Favorites"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleRemoveBook}
              className="flex-row items-center rounded-lg bg-red-50 p-3"
              disabled={loading}>
              <Ionicons name="trash-outline" size={20} color="#EF4444" />
              <Text className="ml-3 font-medium text-red-600">
                Remove from Library
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
