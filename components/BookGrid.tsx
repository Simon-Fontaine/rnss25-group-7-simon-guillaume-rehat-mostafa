import { GoogleBook } from "@/lib/googleBooks";
import { Ionicons } from "@expo/vector-icons";
import React, { memo, useCallback } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  RefreshControlProps,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface BookGridProps {
  books: GoogleBook[];
  onBookPress: (book: GoogleBook) => void;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  onEndReached?: () => void;
  onEndReachedThreshold?: number;
  ListEmptyComponent?: React.ComponentType<any> | React.ReactElement;
  ListFooterComponent?: React.ComponentType<any> | React.ReactElement;
}

const ITEM_WIDTH = (Dimensions.get("window").width - 32 - 20) / 3;

const BookGridItem = memo(
  ({ book, onPress }: { book: GoogleBook; onPress: () => void }) => {
    const getBestImageUrl = (imageLinks?: any) => {
      if (!imageLinks) return null;
      return (
        imageLinks.large ||
        imageLinks.medium ||
        imageLinks.thumbnail ||
        imageLinks.smallThumbnail
      )?.replace("http://", "https://");
    };

    const imageUrl = getBestImageUrl(book.volumeInfo.imageLinks);

    return (
      <TouchableOpacity
        style={{ width: ITEM_WIDTH }}
        className="mb-6"
        activeOpacity={0.7}
        onPress={onPress}>
        {/* Book Cover */}
        <View className="mb-2 h-48 w-full overflow-hidden rounded-lg bg-gray-200">
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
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
    );
  }
);

BookGridItem.displayName = "BookGridItem";

export function BookGrid({
  books,
  onBookPress,
  refreshControl,
  onEndReached,
  onEndReachedThreshold,
  ListEmptyComponent,
  ListFooterComponent,
}: BookGridProps) {
  const renderItem = useCallback(
    ({ item }: { item: GoogleBook }) => (
      <BookGridItem book={item} onPress={() => onBookPress(item)} />
    ),
    [onBookPress]
  );

  const keyExtractor = useCallback(
    (item: GoogleBook, index: number) => `${item.id}-${index}`,
    []
  );

  return (
    <FlatList
      data={books}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      numColumns={3}
      columnWrapperStyle={{ gap: 10 }}
      contentContainerStyle={{ padding: 16 }}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={true}
      maxToRenderPerBatch={9}
      windowSize={10}
      initialNumToRender={9}
      getItemLayout={(_, index) => ({
        length: 248,
        offset: 248 * Math.floor(index / 3),
        index,
      })}
      refreshControl={refreshControl}
      onEndReached={onEndReached}
      onEndReachedThreshold={onEndReachedThreshold}
      ListEmptyComponent={ListEmptyComponent}
      ListFooterComponent={ListFooterComponent}
    />
  );
}
