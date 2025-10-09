import { LoadingOverlay } from "@/components/LoadingOverlay";
import { useAuth } from "@/contexts/AuthContext";
import {
  useAddBook,
  useRemoveBookByGoogleId,
  useUserBookStatus,
} from "@/hooks/useBooks";
import { useBookDetails } from "@/hooks/useGoogleBooks";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  Share,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function BookDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { data: book, isLoading, error } = useBookDetails(id);
  const { data: userBookStatus, refetch: refetchUserStatus } =
    useUserBookStatus(id);
  const addBookMutation = useAddBook();
  const removeBookMutation = useRemoveBookByGoogleId();

  const shareBook = async () => {
    if (!book) return;

    try {
      const { volumeInfo } = book;
      const authors = volumeInfo.authors?.join(", ") || "Unknown Author";
      const year = volumeInfo.publishedDate
        ? new Date(volumeInfo.publishedDate).getFullYear()
        : "";

      let message = `📚 "${volumeInfo.title}" by ${authors}`;

      if (year) {
        message += ` (${year})`;
      }

      if (volumeInfo.averageRating) {
        message += `\n⭐ Rating: ${volumeInfo.averageRating}/5`;
      }

      if (volumeInfo.description) {
        const shortDescription = volumeInfo.description
          .replace(/<[^>]*>/g, "")
          .substring(0, 100);
        message += `\n\n${shortDescription}${volumeInfo.description.length > 100 ? "..." : ""}`;
      }

      if (volumeInfo.previewLink) {
        message += `\n\n🔗 Preview: ${volumeInfo.previewLink}`;
      }

      message += "\n\nShared from Book Worm 📖";

      const result = await Share.share({
        message,
        title: `Check out "${volumeInfo.title}"`,
        url: volumeInfo.previewLink || volumeInfo.infoLink,
      });

      if (result.action === Share.sharedAction) {
        console.log("Book shared successfully");
      }
    } catch (error) {
      console.error("Error sharing book:", error);
      Alert.alert(
        "Share Failed",
        "Unable to share this book. Please try again."
      );
    }
  };

  const addToLibrary = async (
    listType: "to_read" | "reading_list" | "read_list" | "wishlist"
  ) => {
    if (!book || !user) return;

    try {
      await addBookMutation.mutateAsync({
        googleBook: book,
        listType,
      });
      refetchUserStatus();
    } catch (error) {
      console.error("Error adding to library:", error);
    }
  };

  const removeFromLibrary = async () => {
    if (!book || !user) return;

    Alert.alert(
      "Remove Book",
      "Are you sure you want to remove this book from your library?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await removeBookMutation.mutateAsync(book.id);
              refetchUserStatus();
            } catch (error) {
              console.error("Error removing book:", error);
            }
          },
        },
      ]
    );
  };

  const showAddToLibraryOptions = () => {
    const options = [
      { text: "Want to Read", value: "to_read" as const },
      { text: "Currently Reading", value: "reading_list" as const },
      { text: "Read", value: "read_list" as const },
      { text: "Wishlist", value: "wishlist" as const },
    ];

    Alert.alert("Add to Library", "Choose where to add this book:", [
      ...options.map((option) => ({
        text: option.text,
        onPress: () => addToLibrary(option.value),
      })),
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const formatListType = (listType: string) => {
    const map: Record<string, string> = {
      to_read: "Want to Read",
      reading_list: "Currently Reading",
      read_list: "Read",
      wishlist: "Wishlist",
    };
    return map[listType] || listType;
  };

  const getBestImageUrl = (imageLinks?: any) => {
    if (!imageLinks) return null;
    return (
      imageLinks.thumbnail ||
      imageLinks.large ||
      imageLinks.medium ||
      imageLinks.smallThumbnail
    )?.replace("http://", "https://");
  };

  const openPreview = async () => {
    if (book?.volumeInfo.previewLink) {
      try {
        await Linking.openURL(book.volumeInfo.previewLink);
      } catch (error) {
        Alert.alert("Error", "Could not open preview");
      }
    }
  };

  const openPurchaseLink = async () => {
    if (book?.saleInfo?.buyLink) {
      try {
        await Linking.openURL(book.saleInfo.buyLink);
      } catch (error) {
        Alert.alert("Error", "Could not open purchase link");
      }
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <LoadingOverlay visible={true} message="Loading book details..." />
      </SafeAreaView>
    );
  }

  if (error || !book) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <Ionicons name="book-outline" size={64} color="#9CA3AF" />
        <Text className="mt-4 text-lg text-gray-600">
          {error ? "Failed to load book" : "Book not found"}
        </Text>
        <TouchableOpacity
          className="mt-4 rounded-lg bg-blue-500 px-6 py-3"
          onPress={() => router.back()}>
          <Text className="font-semibold text-white">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const { volumeInfo } = book;
  const imageUrl = getBestImageUrl(volumeInfo.imageLinks);

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between border-b border-gray-200 px-6 py-4">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-gray-900">
          Book Details
        </Text>
        <TouchableOpacity onPress={shareBook}>
          <Ionicons name="share-social-outline" size={24} color="#374151" />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-6 py-6">
          {/* Book Cover and Basic Info */}
          <View className="mb-6 flex-row">
            <View className="mr-4 h-56 w-36 overflow-hidden rounded-lg bg-gray-200 shadow-md">
              {imageUrl ? (
                <Image
                  source={{ uri: imageUrl }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="flex-1 items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600">
                  <Ionicons name="book" size={48} color="white" />
                </View>
              )}
            </View>

            <View className="flex-1">
              <Text className="mb-3 text-2xl font-bold text-gray-900">
                {volumeInfo.title}
              </Text>

              {volumeInfo.authors && (
                <Text className="mb-2 text-lg text-gray-700">
                  by {volumeInfo.authors.join(", ")}
                </Text>
              )}

              {volumeInfo.publisher && (
                <Text className="mb-2 text-sm text-gray-600">
                  {volumeInfo.publisher}
                </Text>
              )}

              {volumeInfo.publishedDate && (
                <Text className="mb-2 text-sm text-gray-600">
                  Published: {new Date(volumeInfo.publishedDate).getFullYear()}
                </Text>
              )}

              {volumeInfo.pageCount && (
                <Text className="mb-2 text-sm text-gray-600">
                  {volumeInfo.pageCount} pages
                </Text>
              )}

              {volumeInfo.averageRating && (
                <View className="mb-3 flex-row items-center">
                  <View className="flex-row">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Ionicons
                        key={i}
                        name={
                          i < Math.floor(volumeInfo.averageRating!)
                            ? "star"
                            : "star-outline"
                        }
                        size={16}
                        color="#F59E0B"
                      />
                    ))}
                  </View>
                  <Text className="ml-2 text-sm font-medium text-gray-700">
                    {volumeInfo.averageRating.toFixed(1)}
                  </Text>
                  {volumeInfo.ratingsCount && (
                    <Text className="ml-1 text-sm text-gray-500">
                      ({volumeInfo.ratingsCount} reviews)
                    </Text>
                  )}
                </View>
              )}

              {userBookStatus?.isInLibrary && (
                <View className="rounded-lg bg-green-50 p-2">
                  <Text className="text-sm font-medium text-green-700">
                    In your {formatListType(userBookStatus.listType!)}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Categories */}
          {volumeInfo.categories && volumeInfo.categories.length > 0 && (
            <View className="mb-6">
              <Text className="mb-3 text-lg font-semibold text-gray-900">
                Categories
              </Text>
              <View className="flex-row flex-wrap">
                {volumeInfo.categories.map((category, index) => (
                  <View
                    key={index}
                    className="mb-2 mr-2 rounded-full bg-blue-100 px-3 py-1">
                    <Text className="text-sm text-blue-700">{category}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Description */}
          {volumeInfo.description && (
            <View className="mb-6">
              <Text className="mb-3 text-lg font-semibold text-gray-900">
                Description
              </Text>
              <Text className="text-base leading-6 text-gray-700">
                {volumeInfo.description.replace(/<[^>]*>/g, "")}
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          <View className="mb-6 gap-3">
            {userBookStatus?.isInLibrary ? (
              <>
                <TouchableOpacity
                  className="items-center rounded-lg bg-green-500 py-4"
                  onPress={showAddToLibraryOptions}>
                  <Text className="text-base font-semibold text-white">
                    Update Library Status
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="items-center rounded-lg border border-red-500 py-4"
                  onPress={removeFromLibrary}>
                  <Text className="text-base font-semibold text-red-500">
                    Remove from Library
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                className="flex-row items-center justify-center rounded-lg bg-blue-500 py-4"
                onPress={showAddToLibraryOptions}
                disabled={addBookMutation.isPending}>
                {addBookMutation.isPending && (
                  <ActivityIndicator
                    size="small"
                    color="white"
                    className="mr-2"
                  />
                )}
                <Text className="text-base font-semibold text-white">
                  Add to Library
                </Text>
              </TouchableOpacity>
            )}

            {volumeInfo.previewLink && (
              <TouchableOpacity
                className="items-center rounded-lg border border-blue-500 py-4"
                onPress={openPreview}>
                <Text className="text-base font-semibold text-blue-500">
                  Preview Book
                </Text>
              </TouchableOpacity>
            )}

            {book.saleInfo?.buyLink && (
              <TouchableOpacity
                className="items-center rounded-lg bg-green-600 py-4"
                onPress={openPurchaseLink}>
                <Text className="text-base font-semibold text-white">
                  Buy Book
                  {book.saleInfo.retailPrice && (
                    <Text>
                      {" "}
                      - {book.saleInfo.retailPrice.currencyCode}{" "}
                      {book.saleInfo.retailPrice.amount}
                    </Text>
                  )}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Additional Info */}
          <View className="rounded-lg bg-gray-50 p-4">
            <Text className="mb-3 text-lg font-semibold text-gray-900">
              Additional Information
            </Text>
            {volumeInfo.language && (
              <Text className="mb-2 text-sm text-gray-700">
                <Text className="font-medium">Language:</Text>{" "}
                {volumeInfo.language.toUpperCase()}
              </Text>
            )}
            {volumeInfo.printType && (
              <Text className="mb-2 text-sm text-gray-700">
                <Text className="font-medium">Type:</Text>{" "}
                {volumeInfo.printType}
              </Text>
            )}
            {volumeInfo.industryIdentifiers?.map((identifier, index) => (
              <Text key={index} className="mb-2 text-sm text-gray-700">
                <Text className="font-medium">{identifier.type}:</Text>{" "}
                {identifier.identifier}
              </Text>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
