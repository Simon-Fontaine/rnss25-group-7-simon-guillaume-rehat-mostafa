import BookCarousel from "@/components/BookCarousel";
import { BookSectionSkeleton } from "@/components/BookSectionSkeleton";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useAuth } from "@/contexts/AuthContext";
import {
  useNewReleases,
  useTopRatedBooks,
  useTrendingBooks,
} from "@/hooks/useGoogleBooks";
import { BOOK_CATEGORIES, GoogleBook } from "@/lib/googleBooks";
import { queryClient } from "@/lib/queryClient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DiscoverScreen() {
  const { refreshSession } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const {
    data: trendingBooks = [],
    isLoading: loadingTrending,
    error: trendingError,
  } = useTrendingBooks(
    selectedCategory === "all" ? undefined : selectedCategory
  );

  const {
    data: topRatedBooks = [],
    isLoading: loadingTopRated,
    error: topRatedError,
  } = useTopRatedBooks(
    selectedCategory === "all" ? undefined : selectedCategory
  );

  const {
    data: newReleases = [],
    isLoading: loadingNewReleases,
    error: newReleasesError,
  } = useNewReleases(selectedCategory === "all" ? undefined : selectedCategory);

  const handleCategoryChange = async (category: string) => {
    if (category === selectedCategory) return;
    setSelectedCategory(category);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshSession();
      await queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === "trending" ||
          query.queryKey[0] === "topRated" ||
          query.queryKey[0] === "newReleases",
      });
    } catch (error) {
      console.error("Error refreshing discover page:", error);
      Alert.alert("Error", "Failed to refresh. Please try again.");
    } finally {
      setRefreshing(false);
    }
  }, [refreshSession]);

  const handleBookPress = (book: GoogleBook) => {
    router.push(`/(protected)/book/${book.id}`);
  };

  const handleSeeAll = (type: "trending" | "top-rated" | "new-releases") => {
    router.push({
      pathname: "/(protected)/browse",
      params: {
        category: selectedCategory,
        type: type,
        title: getSectionTitle(type),
      },
    });
  };

  const getSectionTitle = (type: string): string => {
    const categoryLabel =
      BOOK_CATEGORIES.find((cat) => cat.value === selectedCategory)?.label ||
      "All";
    const typeMap = {
      trending: "Trending",
      "top-rated": "Top Rated",
      "new-releases": "New Releases",
    };
    const typeLabel = typeMap[type as keyof typeof typeMap] || type;

    return selectedCategory === "all"
      ? typeLabel
      : `${typeLabel} ${categoryLabel}`;
  };

  const retrySection = (section: "trending" | "topRated" | "newReleases") => {
    queryClient.invalidateQueries({
      queryKey: [
        section,
        selectedCategory === "all" ? "all" : selectedCategory,
      ],
    });
  };

  const selectedCategoryLabel =
    BOOK_CATEGORIES.find((cat) => cat.value === selectedCategory)?.label ||
    "All";

  return (
    <ErrorBoundary>
      <SafeAreaView
        className="flex-1 bg-gray-50"
        edges={["top", "left", "right"]}>
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#3B82F6"
              colors={["#3B82F6"]}
            />
          }>
          {/* Header Section */}
          <View className="bg-white px-6 pb-4 pt-4">
            <TouchableOpacity
              onPress={() => router.push("/search")}
              className="flex-row items-center rounded-xl bg-gray-100 px-4 py-3">
              <Ionicons name="search" size={20} color="#6B7280" />
              <Text className="ml-2 flex-1 text-base text-gray-500">
                Search books, authors...
              </Text>
            </TouchableOpacity>
          </View>

          {/* Categories */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="bg-white px-6 py-3">
            {BOOK_CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category.value}
                className={`mr-3 rounded-full px-4 py-2 ${
                  category.value === selectedCategory
                    ? "bg-blue-500"
                    : "bg-gray-100"
                }`}
                onPress={() => handleCategoryChange(category.value)}
                disabled={
                  loadingTrending || loadingTopRated || loadingNewReleases
                }>
                <Text
                  className={`text-sm font-medium ${
                    category.value === selectedCategory
                      ? "text-white"
                      : "text-gray-700"
                  }`}>
                  {category.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Book Sections */}
          <View className="mt-6">
            {/* Trending Books */}
            {loadingTrending ? (
              <BookSectionSkeleton
                title={
                  selectedCategory === "all"
                    ? "📈 Trending Now"
                    : `📈 Trending ${selectedCategoryLabel}`
                }
              />
            ) : trendingError ? (
              <View className="mb-6 px-6">
                <Text className="mb-4 text-xl font-bold text-gray-900">
                  {selectedCategory === "all"
                    ? "📈 Trending Now"
                    : `📈 Trending ${selectedCategoryLabel}`}
                </Text>
                <View className="rounded-lg bg-red-50 p-4">
                  <Text className="mb-2 text-sm text-red-600">
                    Failed to load trending books
                  </Text>
                  <TouchableOpacity
                    onPress={() => retrySection("trending")}
                    className="self-start rounded bg-red-500 px-3 py-1">
                    <Text className="text-sm text-white">Retry</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <BookCarousel
                title={
                  selectedCategory === "all"
                    ? "📈 Trending Now"
                    : `📈 Trending ${selectedCategoryLabel}`
                }
                books={trendingBooks}
                onBookPress={handleBookPress}
                onSeeAll={() => handleSeeAll("trending")}
              />
            )}

            {/* Top Rated Books */}
            {loadingTopRated ? (
              <BookSectionSkeleton
                title={
                  selectedCategory === "all"
                    ? "⭐ Top Rated"
                    : `⭐ Top Rated ${selectedCategoryLabel}`
                }
              />
            ) : topRatedError ? (
              <View className="mb-6 px-6">
                <Text className="mb-4 text-xl font-bold text-gray-900">
                  {selectedCategory === "all"
                    ? "⭐ Top Rated"
                    : `⭐ Top Rated ${selectedCategoryLabel}`}
                </Text>
                <View className="rounded-lg bg-red-50 p-4">
                  <Text className="mb-2 text-sm text-red-600">
                    Failed to load top rated books
                  </Text>
                  <TouchableOpacity
                    onPress={() => retrySection("topRated")}
                    className="self-start rounded bg-red-500 px-3 py-1">
                    <Text className="text-sm text-white">Retry</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <BookCarousel
                title={
                  selectedCategory === "all"
                    ? "⭐ Top Rated"
                    : `⭐ Top Rated ${selectedCategoryLabel}`
                }
                books={topRatedBooks}
                onBookPress={handleBookPress}
                onSeeAll={() => handleSeeAll("top-rated")}
              />
            )}

            {/* New Releases */}
            {loadingNewReleases ? (
              <BookSectionSkeleton
                title={
                  selectedCategory === "all"
                    ? "🆕 New Releases"
                    : `🆕 New ${selectedCategoryLabel} Releases`
                }
              />
            ) : newReleasesError ? (
              <View className="mb-6 px-6">
                <Text className="mb-4 text-xl font-bold text-gray-900">
                  {selectedCategory === "all"
                    ? "🆕 New Releases"
                    : `🆕 New ${selectedCategoryLabel} Releases`}
                </Text>
                <View className="rounded-lg bg-red-50 p-4">
                  <Text className="mb-2 text-sm text-red-600">
                    Failed to load new releases
                  </Text>
                  <TouchableOpacity
                    onPress={() => retrySection("newReleases")}
                    className="self-start rounded bg-red-500 px-3 py-1">
                    <Text className="text-sm text-white">Retry</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <BookCarousel
                title={
                  selectedCategory === "all"
                    ? "🆕 New Releases"
                    : `🆕 New ${selectedCategoryLabel} Releases`
                }
                books={newReleases}
                onBookPress={handleBookPress}
                onSeeAll={() => handleSeeAll("new-releases")}
              />
            )}
          </View>

          {/* Bottom Spacing */}
          <View className="h-20" />
        </ScrollView>
      </SafeAreaView>
    </ErrorBoundary>
  );
}
