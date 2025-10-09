import { GoogleBook } from "@/lib/googleBooks";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";

interface BookCarouselProps {
  title: string;
  books: GoogleBook[];
  onBookPress: (book: GoogleBook) => void;
  onSeeAll: () => void;
}

export default function BookCarousel({
  title,
  books,
  onBookPress,
  onSeeAll,
}: BookCarouselProps) {
  return (
    <View className="mb-6">
      {/* Section Header */}
      <View className="mb-4 flex-row items-center justify-between px-6">
        <Text className="text-xl font-bold text-gray-900">{title}</Text>
        <TouchableOpacity onPress={onSeeAll}>
          <Text className="text-sm font-medium text-blue-500">See All</Text>
        </TouchableOpacity>
      </View>

      {/* Books Carousel */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="px-6">
        {books.map((book) => (
          <TouchableOpacity
            key={book.id}
            className="mr-4 w-32"
            activeOpacity={0.7}
            onPress={() => onBookPress(book)}>
            {/* Book Cover */}
            <View className="mb-2 h-48 w-32 overflow-hidden rounded-lg bg-gray-200">
              {book.volumeInfo.imageLinks?.thumbnail ? (
                <Image
                  source={{
                    uri: book.volumeInfo.imageLinks.thumbnail.replace(
                      "http://",
                      "https://"
                    ),
                  }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="flex-1 items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600">
                  <Ionicons name="book" size={40} color="white" />
                </View>
              )}
            </View>

            {/* Book Info */}
            <Text
              className="mb-1 text-sm font-semibold text-gray-900"
              numberOfLines={2}>
              {book.volumeInfo.title}
            </Text>
            <Text className="mb-1 text-xs text-gray-600" numberOfLines={1}>
              {book.volumeInfo.authors?.join(", ") || "Unknown Author"}
            </Text>

            {/* Rating */}
            {book.volumeInfo.averageRating && (
              <View className="flex-row items-center">
                <Ionicons name="star" size={12} color="#F59E0B" />
                <Text className="ml-1 text-xs font-medium text-gray-700">
                  {book.volumeInfo.averageRating.toFixed(1)}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}

        {/* Browse More Button */}
        <TouchableOpacity
          className="mr-4 w-32"
          activeOpacity={0.7}
          onPress={onSeeAll}>
          <View className="mb-2 h-48 w-32 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50">
            <Ionicons name="add-circle-outline" size={32} color="#9CA3AF" />
          </View>
          <Text className="text-center text-sm text-gray-600">Browse More</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
