import { Tables } from "@/types/database.types";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

type UserBook = Tables<"user_books"> & {
  book: Tables<"books">;
};

interface BookGridItemProps {
  userBook: UserBook;
  onPress: () => void;
}

export function BookGridItem({ userBook, onPress }: BookGridItemProps) {
  const { book } = userBook;

  return (
    <TouchableOpacity
      className="mb-6 w-[31%]"
      activeOpacity={0.7}
      onPress={onPress}>
      {/* Book Cover */}
      <View className="relative mb-2 h-48 w-full overflow-hidden rounded-lg bg-gray-200">
        {book.thumbnail_url ? (
          <Image
            source={{ uri: book.thumbnail_url }}
            className="h-full w-full"
            resizeMode="cover"
          />
        ) : (
          <View className="flex-1 items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600">
            <Ionicons name="book" size={40} color="white" />
          </View>
        )}

        {/* Overlays */}
        <View className="absolute inset-0">
          {/* Favorite Badge */}
          {userBook.is_favorite && (
            <View className="absolute right-2 top-2 rounded-full bg-white/90 p-1 shadow-sm">
              <Ionicons name="heart" size={16} color="#EF4444" />
            </View>
          )}

          {/* Rating */}
          {userBook.rating && (
            <View className="absolute left-2 top-2 flex-row items-center rounded-full bg-white/90 px-2 py-1 shadow-sm">
              <Ionicons name="star" size={12} color="#F59E0B" />
              <Text className="ml-1 text-xs font-medium text-gray-700">
                {userBook.rating}
              </Text>
            </View>
          )}

          {/* Progress Bar (for currently reading) */}
          {userBook.list_type === "reading_list" &&
            userBook.progress_percentage !== null && (
              <View className="absolute bottom-0 left-0 right-0 bg-black/60 p-2">
                <View className="h-1.5 w-full rounded-full bg-gray-300">
                  <View
                    className="h-1.5 rounded-full bg-green-400"
                    style={{ width: `${userBook.progress_percentage}%` }}
                  />
                </View>
                <Text className="mt-0.5 text-center text-xs text-white">
                  {userBook.progress_percentage}%
                </Text>
              </View>
            )}
        </View>
      </View>

      {/* Book Title */}
      <Text
        className="mb-1 text-sm font-semibold text-gray-900"
        numberOfLines={2}>
        {book.title}
      </Text>

      {/* Authors */}
      {book.authors && book.authors.length > 0 && (
        <Text className="text-xs text-gray-600" numberOfLines={1}>
          {book.authors.join(", ")}
        </Text>
      )}
    </TouchableOpacity>
  );
}
