export const queryKeys = {
  all: ["books"] as const,
  lists: () => [...queryKeys.all, "lists"] as const,
  list: (userId: string, listType: string) =>
    [...queryKeys.lists(), userId, listType] as const,
  allUserBooks: (userId: string) =>
    [...queryKeys.lists(), userId, "all"] as const,
  details: () => [...queryKeys.all, "details"] as const,
  detail: (bookId: string) => [...queryKeys.details(), bookId] as const,
  stats: (userId: string) => ["stats", userId] as const,
  profile: (userId: string) => ["profile", userId] as const,
  goals: (userId: string, year: number) => ["goals", userId, year] as const,
  search: (query: string) => ["search", query] as const,
  trending: (category?: string) => ["trending", category || "all"] as const,
  topRated: (category?: string) => ["topRated", category || "all"] as const,
  newReleases: (category?: string) =>
    ["newReleases", category || "all"] as const,

  // Book Boxes - Fixed for consistency
  bookBoxes: ["bookBoxes"] as const,
  nearbyBoxes: (lat?: number, lng?: number, radius?: number) => {
    // Round coordinates to avoid cache misses from minor GPS fluctuations
    const roundedLat = lat ? Math.round(lat * 1000) / 1000 : undefined;
    const roundedLng = lng ? Math.round(lng * 1000) / 1000 : undefined;
    return [
      ...queryKeys.bookBoxes,
      "nearby",
      roundedLat,
      roundedLng,
      radius,
    ] as const;
  },
  boxBooks: (boxId: string) =>
    [...queryKeys.bookBoxes, "books", boxId] as const,
  userLocation: ["user-location"] as const,
  userBookBoxes: (userId: string) =>
    [...queryKeys.bookBoxes, "user", userId] as const,
  bookBox: (boxId: string) =>
    [...queryKeys.bookBoxes, "detail", boxId] as const,
  searchBookBoxes: (query: string, lat?: number, lng?: number) => {
    const roundedLat = lat ? Math.round(lat * 1000) / 1000 : undefined;
    const roundedLng = lng ? Math.round(lng * 1000) / 1000 : undefined;
    return [
      ...queryKeys.bookBoxes,
      "search",
      query,
      roundedLat,
      roundedLng,
    ] as const;
  },
  boxActivity: (boxId: string, limit: number) =>
    [...queryKeys.bookBoxes, "activity", boxId, limit] as const,
  allBookBoxes: () => [...queryKeys.bookBoxes, "all"] as const,
} as const;
