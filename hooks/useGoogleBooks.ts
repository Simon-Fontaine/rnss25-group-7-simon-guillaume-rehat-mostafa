import {
  getBookById,
  getHighestRatedBooks,
  getNewReleases,
  getTrendingBooks,
  searchBooks,
} from "@/lib/googleBooks";
import { queryKeys } from "@/lib/queryKeys";
import { useQuery } from "@tanstack/react-query";

export function useTrendingBooks(category?: string) {
  return useQuery({
    queryKey: queryKeys.trending(category),
    queryFn: () => getTrendingBooks(category),
    staleTime: 1000 * 60 * 30, // 30 minutes
  });
}

export function useTopRatedBooks(category?: string) {
  return useQuery({
    queryKey: queryKeys.topRated(category),
    queryFn: () => getHighestRatedBooks(category),
    staleTime: 1000 * 60 * 30, // 30 minutes
  });
}

export function useNewReleases(category?: string) {
  return useQuery({
    queryKey: queryKeys.newReleases(category),
    queryFn: () => getNewReleases(category),
    staleTime: 1000 * 60 * 30, // 30 minutes
  });
}

export function useSearchBooks(query: string) {
  return useQuery({
    queryKey: queryKeys.search(query),
    queryFn: () => searchBooks(query),
    enabled: query.length > 0,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

export function useBookDetails(bookId: string) {
  return useQuery({
    queryKey: queryKeys.detail(bookId),
    queryFn: () => getBookById(bookId),
    enabled: !!bookId,
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}
