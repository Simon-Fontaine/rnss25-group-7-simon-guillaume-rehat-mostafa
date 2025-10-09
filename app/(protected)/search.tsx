import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSearchBooks } from "@/hooks/useGoogleBooks";
import { GoogleBook } from "@/lib/googleBooks";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebouncedValue(searchQuery, 500);

  const { data: searchResults = [], isLoading } =
    useSearchBooks(debouncedQuery);

  const handleBookPress = (book: GoogleBook) => {
    router.push(`/(protected)/book/${book.id}`);
  };

  const renderBookItem = ({ item }: { item: GoogleBook }) => {
    const imageUrl = item.volumeInfo.imageLinks?.thumbnail?.replace(
      "http://",
      "https://"
    );

    return (
      <TouchableOpacity
        className="mb-4 flex-row rounded-lg bg-white p-4 shadow-sm"
        onPress={() => handleBookPress(item)}
        activeOpacity={0.7}>
        <View className="mr-4 h-24 w-16 overflow-hidden rounded bg-gray-200">
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              className="h-full w-full"
              resizeMode="cover"
            />
          ) : (
            <View className="flex-1 items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600">
              <Ionicons name="book" size={20} color="white" />
            </View>
          )}
        </View>
        <View className="flex-1">
          <Text className="mb-1 text-base font-semibold text-gray-900">
            {item.volumeInfo.title}
          </Text>
          {item.volumeInfo.authors && (
            <Text className="mb-1 text-sm text-gray-600">
              by {item.volumeInfo.authors.join(", ")}
            </Text>
          )}
          {item.volumeInfo.publishedDate && (
            <Text className="text-xs text-gray-500">
              {new Date(item.volumeInfo.publishedDate).getFullYear()}
            </Text>
          )}
          {item.volumeInfo.averageRating && (
            <View className="mt-1 flex-row items-center">
              <Ionicons name="star" size={12} color="#F59E0B" />
              <Text className="ml-1 text-xs text-gray-600">
                {item.volumeInfo.averageRating.toFixed(1)}
              </Text>
            </View>
          )}
        </View>
        <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1">
        <View className="flex-1">
          <View className="bg-white px-4 py-3 shadow-sm">
            <View className="flex-row items-center">
              <TouchableOpacity onPress={() => router.back()} className="mr-3">
                <Ionicons name="arrow-back" size={24} color="#374151" />
              </TouchableOpacity>
              <View className="flex-1 flex-row items-center rounded-lg bg-gray-100 px-3 py-2">
                <Ionicons name="search" size={20} color="#6B7280" />
                <TextInput
                  className="ml-2 flex-1 text-base text-gray-900"
                  placeholder="Search books, authors..."
                  placeholderTextColor="#9CA3AF"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  returnKeyType="search"
                  autoFocus
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery("")}>
                    <Ionicons name="close-circle" size={20} color="#9CA3AF" />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>

          <FlatList
            data={searchResults}
            renderItem={renderBookItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16 }}
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center py-20">
                {isLoading ? (
                  <ActivityIndicator size="large" color="#3B82F6" />
                ) : searchQuery.length > 0 ? (
                  <>
                    <Ionicons name="search-outline" size={48} color="#9CA3AF" />
                    <Text className="mt-2 text-gray-500">
                      No books found for &quot;{searchQuery}&quot;
                    </Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="book-outline" size={48} color="#9CA3AF" />
                    <Text className="mt-2 text-gray-500">
                      Search for books to add to your library
                    </Text>
                  </>
                )}
              </View>
            }
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
