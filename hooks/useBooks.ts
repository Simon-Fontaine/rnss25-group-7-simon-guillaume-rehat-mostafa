import * as booksApi from "@/api/books";
import { useAuth } from "@/contexts/AuthContext";
import { GoogleBook } from "@/lib/googleBooks";
import { queryKeys } from "@/lib/queryKeys";
import { Tables } from "@/types/database.types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

// Hook to fetch books by list type
export function useBooksList(listType: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: queryKeys.list(user?.id || "", listType),
    queryFn: () => booksApi.fetchUserBooks(user!.id, listType),
    enabled: !!user,
  });
}

// Hook to fetch all user books
export function useAllUserBooks() {
  const { user } = useAuth();

  return useQuery({
    queryKey: queryKeys.allUserBooks(user?.id || ""),
    queryFn: () => booksApi.fetchAllUserBooks(user!.id),
    enabled: !!user,
  });
}

// Hook to fetch user stats
export function useBookStats() {
  const { user } = useAuth();

  return useQuery({
    queryKey: queryKeys.stats(user?.id || ""),
    queryFn: () => booksApi.fetchUserStats(user!.id),
    enabled: !!user,
    refetchInterval: 1000 * 60 * 5, // Refetch every 5 minutes
  });
}

// Hook to check if user has a book
export function useUserBookStatus(googleBooksId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["userBookStatus", user?.id, googleBooksId],
    queryFn: () => booksApi.checkUserBook(user!.id, googleBooksId),
    enabled: !!user && !!googleBooksId,
  });
}

// Hook to add book to library
export function useAddBook() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      googleBook,
      listType,
    }: {
      googleBook: GoogleBook;
      listType: string;
    }) => {
      if (!user) throw new Error("No user");

      await booksApi.addOrUpdateUserBook(user.id, googleBook, listType);

      return { googleBook, listType };
    },
    onSuccess: ({ googleBook, listType }) => {
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats(user!.id) });
      queryClient.invalidateQueries({
        queryKey: ["userBookStatus", user!.id, googleBook.id],
      });

      Alert.alert(
        "Success",
        `Added "${googleBook.volumeInfo.title}" to ${formatListType(listType)}`
      );
    },
    onError: (error) => {
      Alert.alert("Error", "Failed to add book to library");
      console.error("Add book error:", error);
    },
  });
}

// Hook to update user book
export function useUpdateUserBook() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userBookId,
      updates,
    }: {
      userBookId: string;
      updates: Partial<Tables<"user_books">>;
    }) => {
      await booksApi.updateUserBook(userBookId, updates);
      return { userBookId, updates };
    },
    onSuccess: () => {
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats(user!.id) });
    },
    onError: (error) => {
      Alert.alert("Error", "Failed to update book");
      console.error("Update book error:", error);
    },
  });
}

// Hook to remove book
export function useRemoveBook() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userBookId: string) => {
      await booksApi.removeUserBook(userBookId);
      return userBookId;
    },
    onSuccess: () => {
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats(user!.id) });

      Alert.alert("Success", "Book removed from library");
    },
    onError: (error) => {
      Alert.alert("Error", "Failed to remove book");
      console.error("Remove book error:", error);
    },
  });
}

// Hook to remove book by Google Books ID
export function useRemoveBookByGoogleId() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (googleBooksId: string) => {
      if (!user) throw new Error("No user");
      await booksApi.removeBookFromLibrary(user.id, googleBooksId);
      return googleBooksId;
    },
    onSuccess: (googleBooksId) => {
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats(user!.id) });
      queryClient.invalidateQueries({
        queryKey: ["userBookStatus", user!.id, googleBooksId],
      });

      Alert.alert("Success", "Book removed from library");
    },
    onError: (error) => {
      Alert.alert("Error", "Failed to remove book");
      console.error("Remove book error:", error);
    },
  });
}

// Hook for reading goals
export function useReadingGoal(year: number) {
  const { user } = useAuth();

  return useQuery({
    queryKey: queryKeys.goals(user?.id || "", year),
    queryFn: () => booksApi.fetchReadingGoal(user!.id, year),
    enabled: !!user,
  });
}

// Hook to update reading goal
export function useUpdateReadingGoal() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      year,
      targetBooks,
      currentBooks,
    }: {
      year: number;
      targetBooks: number;
      currentBooks: number;
    }) => {
      if (!user) throw new Error("No user");
      await booksApi.upsertReadingGoal(
        user.id,
        year,
        targetBooks,
        currentBooks
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.goals(user!.id, variables.year),
      });
    },
    onError: (error) => {
      Alert.alert("Error", "Failed to update reading goal");
      console.error("Update goal error:", error);
    },
  });
}

function formatListType(listType: string): string {
  const map: Record<string, string> = {
    to_read: "Want to Read",
    reading_list: "Currently Reading",
    read_list: "Read",
    wishlist: "Wishlist",
  };
  return map[listType] || listType;
}
