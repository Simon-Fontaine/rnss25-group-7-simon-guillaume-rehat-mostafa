import { UserBook } from "@/api/books";
import { BookActionsModal } from "@/components/BookActionsModal";
import { BookGridItem } from "@/components/BookGridItem";
import { useBooksList } from "@/hooks/useBooks";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const SHELVES = [
  {
    key: "reading_list",
    title: "Reading",
    icon: "book",
    color: "#10B981",
    bgColor: "#F0FDF4",
  },
  {
    key: "to_read",
    title: "To Read",
    icon: "bookmark",
    color: "#F59E0B",
    bgColor: "#FFFBEB",
  },
  {
    key: "read_list",
    title: "Read",
    icon: "checkmark-circle",
    color: "#8B5CF6",
    bgColor: "#F5F3FF",
  },
  {
    key: "wishlist",
    title: "Wishlist",
    icon: "heart",
    color: "#EF4444",
    bgColor: "#FEF2F2",
  },
];

export default function Library() {
  const [activeTab, setActiveTab] = useState("reading_list");
  const [selectedBook, setSelectedBook] = useState<UserBook | null>(null);
  const [showActionsModal, setShowActionsModal] = useState(false);

  const {
    data: books = [],
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useBooksList(activeTab);

  const handleBookPress = (userBook: UserBook) => {
    setSelectedBook(userBook);
    setShowActionsModal(true);
  };

  const handleBookUpdate = () => {
    // Data will be automatically refreshed via React Query
  };

  const currentShelf = SHELVES.find((shelf) => shelf.key === activeTab)!;

  return (
    <View className="flex-1 bg-white">
      <View className="px-4 pt-2">
        <Text className="mb-4 text-xl font-bold text-gray-900">
          📚 My Library
        </Text>

        {/* Tabs Header - Scrollable */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mb-4">
          {SHELVES.map((shelf) => (
            <TouchableOpacity
              key={shelf.key}
              onPress={() => setActiveTab(shelf.key)}
              className={`mr-3 rounded-full px-4 py-2 ${
                activeTab === shelf.key
                  ? "bg-blue-500"
                  : "border border-gray-200 bg-white"
              }`}>
              <View className="flex-row items-center">
                <Ionicons
                  name={shelf.icon as any}
                  size={16}
                  color={activeTab === shelf.key ? "#FFFFFF" : shelf.color}
                />
                <Text
                  className={`ml-2 text-sm font-medium ${
                    activeTab === shelf.key ? "text-white" : "text-gray-700"
                  }`}>
                  {shelf.title}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Books Grid */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text className="mt-2 text-gray-600">Failed to load books</Text>
          <TouchableOpacity
            onPress={() => refetch()}
            className="mt-4 rounded-lg bg-blue-500 px-4 py-2">
            <Text className="text-white">Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => refetch()}
              tintColor="#3B82F6"
            />
          }>
          {books.length > 0 ? (
            <View className="px-4 py-2">
              <View className="flex-row flex-wrap gap-x-[3.5%]">
                {books.map((userBook) => (
                  <BookGridItem
                    key={userBook.id}
                    userBook={userBook}
                    onPress={() => handleBookPress(userBook)}
                  />
                ))}
              </View>
            </View>
          ) : (
            <View className="items-center py-20">
              <View
                className="mb-4 h-20 w-20 items-center justify-center rounded-full"
                style={{ backgroundColor: currentShelf.bgColor }}>
                <Ionicons
                  name={currentShelf.icon as any}
                  size={40}
                  color={currentShelf.color}
                />
              </View>
              <Text className="mb-2 text-lg font-semibold text-gray-900">
                No books yet
              </Text>
              <Text className="mb-4 text-center text-sm text-gray-600">
                Start building your {currentShelf.title.toLowerCase()}{" "}
                collection
              </Text>
              <TouchableOpacity
                onPress={() => router.push("/(protected)/search")}
                className="rounded-lg bg-blue-500 px-6 py-3">
                <Text className="font-semibold text-white">Add Books</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      )}

      {/* Actions Modal */}
      {selectedBook && (
        <BookActionsModal
          visible={showActionsModal}
          userBook={selectedBook}
          onClose={() => {
            setShowActionsModal(false);
            setSelectedBook(null);
          }}
          onUpdate={handleBookUpdate}
        />
      )}
    </View>
  );
}
