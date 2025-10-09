import { BookGrid } from "@/components/BookGrid";
import { BookGridSkeleton } from "@/components/BookGridSkeleton";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { getBooksByCategory, GoogleBook } from "@/lib/googleBooks";
import { Ionicons } from "@expo/vector-icons";
import { useInfiniteQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function BrowseScreen() {
  const {
    category = "all",
    type = "all",
    title = "Browse Books",
  } = useLocalSearchParams<{
    category: string;
    type: "trending" | "top-rated" | "new-releases" | "all";
    title: string;
  }>();

  const ITEMS_PER_PAGE = 20;

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: ["browse", category, type],
    queryFn: ({ pageParam = 0 }) =>
      getBooksByCategory(category, type as any, pageParam, ITEMS_PER_PAGE),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loadedItems = allPages.reduce((sum, page) => sum + page.length, 0);
      return lastPage.length === ITEMS_PER_PAGE ? loadedItems : undefined;
    },
  });

  const books = data?.pages.flat() ?? [];

  const handleBookPress = (book: GoogleBook) => {
    router.push(`/(protected)/book/${book.id}`);
  };

  const handleEndReached = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView
        className="flex-1 bg-gray-50"
        edges={["top", "left", "right"]}>
        <View className="flex-row items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="flex-1 text-center text-lg font-semibold text-gray-900">
            {title}
          </Text>
          <View className="w-6" />
        </View>
        <BookGridSkeleton />
      </SafeAreaView>
    );
  }

  if (error && books.length === 0) {
    return (
      <SafeAreaView
        className="flex-1 bg-gray-50"
        edges={["top", "left", "right"]}>
        <View className="flex-row items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="flex-1 text-center text-lg font-semibold text-gray-900">
            {title}
          </Text>
          <View className="w-6" />
        </View>
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="book-outline" size={64} color="#9CA3AF" />
          <Text className="mt-4 text-lg text-gray-600">
            Failed to load books
          </Text>
          <TouchableOpacity
            className="mt-4 rounded-lg bg-blue-500 px-6 py-3"
            onPress={() => refetch()}>
            <Text className="font-semibold text-white">Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <ErrorBoundary>
      <SafeAreaView
        className="flex-1 bg-gray-50"
        edges={["top", "left", "right"]}>
        {/* Header */}
        <View className="flex-row items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="flex-1 text-center text-lg font-semibold text-gray-900">
            {title}
          </Text>
          <TouchableOpacity onPress={() => router.push("/search")}>
            <Ionicons name="search" size={24} color="#374151" />
          </TouchableOpacity>
        </View>

        {/* Books Grid - Modified to handle everything within BookGrid */}
        <View className="flex-1">
          <BookGrid
            books={books}
            onBookPress={handleBookPress}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={() => refetch()}
                tintColor="#3B82F6"
                colors={["#3B82F6"]}
              />
            }
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.5}
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center py-20">
                <Ionicons name="book-outline" size={64} color="#9CA3AF" />
                <Text className="mt-4 text-lg text-gray-600">
                  No books found
                </Text>
              </View>
            }
            ListFooterComponent={
              <>
                {isFetchingNextPage && (
                  <View className="py-6">
                    <ActivityIndicator size="large" color="#3B82F6" />
                  </View>
                )}
                {!hasNextPage && books.length > 0 && (
                  <View className="py-6">
                    <Text className="text-center text-gray-500">
                      No more books to load
                    </Text>
                  </View>
                )}
              </>
            }
          />
        </View>
      </SafeAreaView>
    </ErrorBoundary>
  );
}
