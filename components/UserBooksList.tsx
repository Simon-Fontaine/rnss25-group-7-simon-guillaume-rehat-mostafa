import { supabase } from "@/lib/supabase";
import { Tables } from "@/types/database.types";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type UserBook = Tables<"user_books"> & {
  book: Tables<"books">;
};

interface UserBooksListProps {
  userId: string;
  listType: "to_read" | "reading_list" | "read_list";
}

export function UserBooksList({ userId, listType }: UserBooksListProps) {
  const [books, setBooks] = useState<UserBook[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, listType]);

  const fetchUserBooks = async () => {
    try {
      const { data, error } = await supabase
        .from("user_books")
        .select(
          `
          *,
          book:books(*)
        `
        )
        .eq("user_id", userId)
        .eq("list_type", listType)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setBooks(data || []);
    } catch (error) {
      console.error("Error fetching user books:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderBook = ({ item }: { item: UserBook }) => (
    <TouchableOpacity className="mb-3 flex-row rounded-lg bg-white p-3 shadow-sm">
      <Image
        source={{
          uri:
            item.book.thumbnail_url ||
            "https://placehold.co/80x120.png?text=No+Cover",
        }}
        className="mr-3 h-20 w-14 rounded"
        resizeMode="cover"
      />
      <View className="flex-1">
        <Text
          className="mb-1 text-sm font-semibold text-gray-900"
          numberOfLines={2}>
          {item.book.title}
        </Text>
        {item.book.authors && item.book.authors.length > 0 && (
          <Text className="mb-1 text-xs text-gray-600" numberOfLines={1}>
            {item.book.authors.join(", ")}
          </Text>
        )}
        <View className="flex-row items-center">
          {item.rating && (
            <View className="mr-3 flex-row items-center">
              <Ionicons name="star" size={12} color="#F59E0B" />
              <Text className="ml-1 text-xs text-gray-700">{item.rating}</Text>
            </View>
          )}
          {item.date_finished && (
            <Text className="text-xs text-gray-500">
              Finished {new Date(item.date_finished).toLocaleDateString()}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center py-8">
        <ActivityIndicator size="small" color="#3B82F6" />
      </View>
    );
  }

  return (
    <FlatList
      data={books}
      renderItem={renderBook}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
      ListEmptyComponent={
        <View className="items-center py-8">
          <Ionicons name="book-outline" size={32} color="#9CA3AF" />
          <Text className="mt-2 text-sm text-gray-500">
            No books in this list yet
          </Text>
        </View>
      }
    />
  );
}
