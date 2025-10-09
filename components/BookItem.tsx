import { BookActionsModal } from "@/components/BookActionsModal";
import { Tables } from "@/types/database.types";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

type UserBook = Tables<"user_books"> & {
  book: Tables<"books">;
};

interface BookItemProps {
  userBook: UserBook;
  onPress: () => void;
  onUpdate: () => void;
}

export function BookItem({ userBook, onPress, onUpdate }: BookItemProps) {
  const [showActions, setShowActions] = useState(false);
  const { book } = userBook;

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getProgressColor = () => {
    const progress = userBook.progress_percentage || 0;
    if (progress >= 80) return "#10B981";
    if (progress >= 50) return "#F59E0B";
    return "#6B7280";
  };

  return (
    <>
      <TouchableOpacity
        className="mb-4 flex-row rounded-xl bg-gray-50 p-4 shadow-sm"
        onPress={onPress}
        activeOpacity={0.7}>
        {/* Book Cover */}
        <View className="mr-4 h-24 w-16 overflow-hidden rounded-lg bg-gray-200">
          {book.thumbnail_url ? (
            <Image
              source={{ uri: book.thumbnail_url }}
              className="h-full w-full"
              resizeMode="cover"
            />
          ) : (
            <View className="flex-1 items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600">
              <Ionicons name="book" size={20} color="white" />
            </View>
          )}
        </View>

        {/* Book Info */}
        <View className="flex-1">
          <Text
            className="mb-1 text-base font-semibold text-gray-900"
            numberOfLines={2}>
            {book.title}
          </Text>

          {book.authors && book.authors.length > 0 && (
            <Text className="mb-1 text-sm text-gray-600" numberOfLines={1}>
              by {book.authors.join(", ")}
            </Text>
          )}

          {/* Rating */}
          {userBook.rating && (
            <View className="mb-1 flex-row items-center">
              <View className="flex-row">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Ionicons
                    key={i}
                    name={i < userBook.rating! ? "star" : "star-outline"}
                    size={12}
                    color="#F59E0B"
                  />
                ))}
              </View>
              <Text className="ml-1 text-xs text-gray-600">
                {userBook.rating}/5
              </Text>
            </View>
          )}

          {/* Progress Bar (for currently reading) */}
          {userBook.list_type === "reading_list" &&
            userBook.progress_percentage !== null && (
              <View className="mb-1">
                <View className="h-2 w-full rounded-full bg-gray-200">
                  <View
                    className="h-2 rounded-full"
                    style={{
                      width: `${userBook.progress_percentage}%`,
                      backgroundColor: getProgressColor(),
                    }}
                  />
                </View>
                <Text className="mt-1 text-xs text-gray-500">
                  {userBook.progress_percentage}% complete
                  {userBook.current_page && book.page_count && (
                    <Text>
                      {" "}
                      · {userBook.current_page}/{book.page_count} pages
                    </Text>
                  )}
                </Text>
              </View>
            )}

          {/* Dates */}
          <View className="flex-row items-center">
            {userBook.date_started && (
              <Text className="text-xs text-gray-500">
                Started {formatDate(userBook.date_started)}
              </Text>
            )}
            {userBook.date_finished && (
              <Text className="text-xs text-gray-500">
                Finished {formatDate(userBook.date_finished)}
              </Text>
            )}
            {!userBook.date_started && !userBook.date_finished && (
              <Text className="text-xs text-gray-500">
                Added {formatDate(userBook.date_added)}
              </Text>
            )}
          </View>

          {/* Favorite indicator */}
          {userBook.is_favorite && (
            <View className="absolute right-0 top-0">
              <Ionicons name="heart" size={16} color="#EF4444" />
            </View>
          )}
        </View>

        {/* Actions Button */}
        <TouchableOpacity
          onPress={() => setShowActions(true)}
          className="ml-2 h-8 w-8 items-center justify-center rounded-full bg-gray-200">
          <Ionicons name="ellipsis-horizontal" size={16} color="#6B7280" />
        </TouchableOpacity>
      </TouchableOpacity>

      {/* Actions Modal */}
      <BookActionsModal
        visible={showActions}
        userBook={userBook}
        onClose={() => setShowActions(false)}
        onUpdate={onUpdate}
      />
    </>
  );
}
