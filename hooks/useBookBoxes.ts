import * as bookBoxAPI from "@/api/bookBoxes";
import { useAuth } from "@/contexts/AuthContext";
import { queryKeys } from "@/lib/queryKeys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Location from "expo-location";
import { Alert } from "react-native";

// Hook to get user's current location
export function useLocation() {
  return useQuery({
    queryKey: queryKeys.userLocation,
    queryFn: async () => {
      try {
        // Check if location services are enabled
        const enabled = await Location.hasServicesEnabledAsync();
        if (!enabled) {
          throw new Error("Location services are disabled");
        }

        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          throw new Error("Location permission denied");
        }

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 10000, // Update every 10 seconds max
          distanceInterval: 50, // Update if moved 50 meters
        });

        return {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          accuracy: location.coords.accuracy,
          timestamp: location.timestamp,
        };
      } catch (error) {
        console.error("Location error:", error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
    retry: (failureCount, error: any) => {
      // Don't retry if permission denied
      if (error?.message?.includes("permission")) return false;
      return failureCount < 3;
    },
  });
}

// Hook to get nearby book boxes
export function useNearbyBookBoxes(
  latitude?: number,
  longitude?: number,
  radiusKm: number = 10
) {
  return useQuery({
    queryKey: queryKeys.nearbyBoxes(latitude, longitude, radiusKm),
    queryFn: async () => {
      if (!latitude || !longitude) return [];

      try {
        // Fetch fresh data
        const boxes = await bookBoxAPI.getNearbyBookBoxes(
          latitude,
          longitude,
          radiusKm
        );

        return boxes;
      } catch (error) {
        console.error("Error fetching nearby boxes:", error);
        throw error;
      }
    },
    enabled: !!(latitude && longitude),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

// Hook to create book box
export function useCreateBookBox() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (boxData: bookBoxAPI.CreateBoxData) =>
      bookBoxAPI.createBookBox(user!.id, boxData),
    onSuccess: async () => {
      // Invalidate all book box related queries including nearby boxes
      await queryClient.invalidateQueries({ queryKey: queryKeys.bookBoxes });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.allBookBoxes(),
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.userBookBoxes(user!.id),
      });

      Alert.alert("Success", "Book box created successfully!");
    },
    onError: (error: any) => {
      Alert.alert("Error", "Failed to create book box. Please try again.");
      console.error("Create box error:", error);
    },
  });
}

// Hook to delete book box
export function useDeleteBookBox() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (boxId: string) => bookBoxAPI.deleteBookBox(boxId),
    onSuccess: async () => {
      // Invalidate all book box related queries including nearby boxes
      await queryClient.invalidateQueries({ queryKey: queryKeys.bookBoxes });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.allBookBoxes(),
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.userBookBoxes(user!.id),
      });

      Alert.alert("Success", "Book box deleted successfully!");
    },
    onError: (error: any) => {
      Alert.alert("Error", "Failed to delete book box. Please try again.");
      console.error("Delete box error:", error);
    },
  });
}

// Hook to remove book from box
export function useRemoveBookFromBox() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { bookBoxBookId: string; boxId: string }) => {
      await bookBoxAPI.removeBookFromBox(params.bookBoxBookId, user!.id);
      return { boxId: params.boxId };
    },
    onSuccess: async (_, variables) => {
      // Invalidate specific box books query FIRST
      await queryClient.invalidateQueries({
        queryKey: queryKeys.boxBooks(variables.boxId),
      });

      // Then invalidate the box details
      await queryClient.invalidateQueries({
        queryKey: queryKeys.bookBox(variables.boxId),
      });

      // Invalidate nearby boxes to update counts
      await queryClient.invalidateQueries({
        queryKey: queryKeys.nearbyBoxes(),
      });

      // Invalidate user's book lists
      await queryClient.invalidateQueries({
        queryKey: queryKeys.lists(),
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.stats(user!.id),
      });

      Alert.alert("Success", "Book removed from box successfully!");
    },
    onError: (error: any) => {
      Alert.alert("Error", "Failed to remove book from box. Please try again.");
      console.error("Remove book from box error:", error);
    },
  });
}

// Hook to update book box
export function useUpdateBookBox() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ boxId, updates }: { boxId: string; updates: any }) =>
      bookBoxAPI.updateBookBox(boxId, updates),
    onSuccess: async (_, variables) => {
      // Invalidate all related queries including nearby boxes
      await queryClient.invalidateQueries({ queryKey: queryKeys.bookBoxes });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.bookBox(variables.boxId),
      });

      Alert.alert("Success", "Book box updated successfully!");
    },
    onError: (error: any) => {
      Alert.alert("Error", "Failed to update book box. Please try again.");
      console.error("Update box error:", error);
    },
  });
}

// Hook to get books in a box
export function useBoxBooks(boxId: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.boxBooks(boxId),
    queryFn: () => bookBoxAPI.getBoxBooks(boxId),
    enabled: options?.enabled !== false && !!boxId,
    staleTime: 1000 * 60, // 1 minute
  });
}

// Hook to add book to box
export function useAddBookToBox() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      boxId,
      bookId,
      condition,
      notes,
    }: {
      boxId: string;
      bookId: string;
      condition?: "excellent" | "good" | "fair" | "poor";
      notes?: string;
    }) => bookBoxAPI.addBookToBox(boxId, bookId, user!.id, condition, notes),
    onSuccess: async (_, variables) => {
      // Invalidate all related queries
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.boxBooks(variables.boxId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.bookBox(variables.boxId),
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.nearbyBoxes() }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.boxActivity(variables.boxId, 10),
        }),
      ]);
    },
    onError: (error: any) => {
      Alert.alert("Error", "Failed to add book to box. Please try again.");
      console.error("Add book to box error:", error);
    },
  });
}

// Hook to take book from box
export function useTakeBookFromBox() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { bookBoxBookId: string; boxId: string }) => {
      await bookBoxAPI.takeBookFromBox(params.bookBoxBookId, user!.id);
      return { boxId: params.boxId };
    },
    onSuccess: async (_, variables) => {
      // Invalidate specific box books query FIRST
      await queryClient.invalidateQueries({
        queryKey: queryKeys.boxBooks(variables.boxId),
      });

      await queryClient.invalidateQueries({
        queryKey: queryKeys.bookBox(variables.boxId),
      });

      await queryClient.invalidateQueries({
        queryKey: queryKeys.nearbyBoxes(),
      });

      await queryClient.invalidateQueries({
        queryKey: queryKeys.lists(),
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.stats(user!.id),
      });

      Alert.alert("Success", "Book taken from box successfully!");
    },
    onError: (error: any) => {
      Alert.alert("Error", "Failed to take book from box. Please try again.");
      console.error("Take book error:", error);
    },
  });
}

// Hook to get user's book boxes
export function useUserBookBoxes() {
  const { user } = useAuth();

  return useQuery({
    queryKey: queryKeys.userBookBoxes(user?.id || ""),
    queryFn: () => bookBoxAPI.getUserBookBoxes(user!.id),
    enabled: !!user,
  });
}

// Hook to get book box by ID
export function useBookBox(boxId: string) {
  return useQuery({
    queryKey: queryKeys.bookBox(boxId),
    queryFn: () => bookBoxAPI.getBookBoxById(boxId),
    enabled: !!boxId,
  });
}

// Hook to search book boxes
export function useSearchBookBoxes(
  query: string,
  userLat?: number,
  userLon?: number
) {
  return useQuery({
    queryKey: queryKeys.searchBookBoxes(query, userLat, userLon),
    queryFn: () => bookBoxAPI.searchBookBoxes(query, userLat, userLon),
    enabled: query.length > 0,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// Hook to get box activity
export function useBoxActivity(boxId: string, limit: number = 10) {
  return useQuery({
    queryKey: queryKeys.boxActivity(boxId, limit),
    queryFn: () => bookBoxAPI.getBoxActivity(boxId, limit),
    enabled: !!boxId,
  });
}
