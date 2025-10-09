import * as booksApi from "@/api/books";
import { GoogleBook } from "@/lib/googleBooks";
import { supabase } from "@/lib/supabase";
import { Tables } from "@/types/database.types";
import { calculateDistance } from "@/utils/location";

export type BookBox = Tables<"book_boxes">;
export type BookBoxBook = Tables<"book_box_books"> & {
  books: Tables<"books">;
};

export interface NearbyBox extends BookBox {
  distance_km: number;
  available_books_count: number;
  total_books_count: number;
  creator_username: string;
}

export interface CreateBoxData {
  name: string;
  description?: string;
  latitude: number;
  longitude: number;
  address: string;
  access_hours?: string;
  rules?: string;
  contact_info?: string;
}

// Get nearby book boxes with manual calculation
export async function getNearbyBookBoxes(
  latitude: number,
  longitude: number,
  radiusKm: number = 10
): Promise<NearbyBox[]> {
  try {
    // Get all active book boxes with their creator profiles and book counts in a single query
    const { data: boxesWithCounts, error: boxesError } = await supabase
      .from("book_boxes")
      .select(
        `
        *,
        profiles!book_boxes_creator_id_fkey(username),
        book_box_books(id, is_available)
      `
      )
      .eq("is_active", true);

    if (boxesError) throw boxesError;

    if (!boxesWithCounts || boxesWithCounts.length === 0) {
      return [];
    }

    // Calculate distances and filter by radius
    const nearbyBoxes: NearbyBox[] = [];

    for (const box of boxesWithCounts) {
      const distance = calculateDistance(
        latitude,
        longitude,
        box.latitude,
        box.longitude
      );

      // Only include boxes within the specified radius
      if (distance <= radiusKm) {
        const bookCounts = (box as any).book_box_books || [];
        const totalBooks = bookCounts.length;
        const availableBooks = bookCounts.filter(
          (book: any) => book.is_available
        ).length;

        nearbyBoxes.push({
          ...box,
          distance_km: distance,
          available_books_count: availableBooks,
          total_books_count: totalBooks,
          creator_username: (box.profiles as any)?.username || "Unknown",
        });
      }
    }

    // Sort by distance
    return nearbyBoxes.sort((a, b) => a.distance_km - b.distance_km);
  } catch (error) {
    console.error("Error fetching nearby book boxes:", error);
    throw error;
  }
}

// Create a new book box
export async function createBookBox(
  userId: string,
  boxData: CreateBoxData
): Promise<BookBox> {
  const { data, error } = await supabase
    .from("book_boxes")
    .insert({
      ...boxData,
      creator_id: userId,
      is_active: true,
      is_verified: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Delete book box (soft delete by setting is_active to false)
export async function deleteBookBox(boxId: string): Promise<void> {
  const { error } = await supabase
    .from("book_boxes")
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq("id", boxId);

  if (error) throw error;
}

// Update book box
export async function updateBookBox(
  boxId: string,
  updates: Partial<BookBox>
): Promise<void> {
  const { error } = await supabase
    .from("book_boxes")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", boxId);

  if (error) throw error;
}

// Get books in a box
export async function getBoxBooks(boxId: string): Promise<BookBoxBook[]> {
  const { data, error } = await supabase
    .from("book_box_books")
    .select(
      `
      *,
      books(*)
    `
    )
    .eq("book_box_id", boxId)
    .eq("is_available", true);

  if (error) throw error;
  return data || [];
}

// Add book to box
export async function addBookToBox(
  boxId: string,
  bookId: string,
  donorId: string,
  condition: "excellent" | "good" | "fair" | "poor" = "good",
  notes?: string
): Promise<void> {
  const { error } = await supabase.from("book_box_books").insert({
    book_box_id: boxId,
    book_id: bookId,
    donor_id: donorId,
    condition,
    notes,
    is_available: true,
    date_added: new Date().toISOString(),
    created_at: new Date().toISOString(),
  });

  if (error) throw error;

  // Create activity record
  await supabase.from("book_box_activity").insert({
    book_box_id: boxId,
    book_id: bookId,
    user_id: donorId,
    activity_type: "book_added",
    created_at: new Date().toISOString(),
  });
}

// Take book from box
export async function takeBookFromBox(
  bookBoxBookId: string,
  userId: string
): Promise<void> {
  try {
    // Get the book details first
    const { data: bookBoxBook, error: fetchError } = await supabase
      .from("book_box_books")
      .select(
        `
        *,
        books(*)
      `
      )
      .eq("id", bookBoxBookId)
      .single();

    if (fetchError) {
      console.error("Error fetching book box book:", fetchError);
      throw fetchError;
    }

    if (!bookBoxBook) {
      throw new Error("Book not found in box");
    }

    // Check if book is still available
    if (!bookBoxBook.is_available) {
      throw new Error("This book has already been taken");
    }

    // Update the book as taken
    const { error: updateError } = await supabase
      .from("book_box_books")
      .update({
        is_available: false,
        taken_by_user_id: userId,
        date_taken: new Date().toISOString(),
      })
      .eq("id", bookBoxBookId)
      .eq("is_available", true); // Ensure it's still available (prevent race conditions)

    if (updateError) {
      console.error("Error updating book box book:", updateError);
      throw updateError;
    }

    // Create activity record
    const { error: activityError } = await supabase
      .from("book_box_activity")
      .insert({
        book_box_id: bookBoxBook.book_box_id,
        book_id: bookBoxBook.book_id,
        user_id: userId,
        activity_type: "book_taken",
        created_at: new Date().toISOString(),
      });

    if (activityError) {
      console.error("Error creating activity record:", activityError);
      // Don't throw here, activity is secondary
    }

    // Add book to user's library under "to_read" list
    if (bookBoxBook.books && bookBoxBook.books.google_books_id) {
      try {
        const googleBook: GoogleBook = {
          id: bookBoxBook.books.google_books_id,
          volumeInfo: {
            title: bookBoxBook.books.title,
            authors: bookBoxBook.books.authors,
            description: bookBoxBook.books.description,
            imageLinks: {
              thumbnail: bookBoxBook.books.thumbnail_url,
            },
            publishedDate: bookBoxBook.books.published_date,
            pageCount: bookBoxBook.books.page_count,
            categories: bookBoxBook.books.categories,
          },
        } as GoogleBook;

        await booksApi.addOrUpdateUserBook(userId, googleBook, "to_read");
      } catch (libraryError) {
        console.error("Error adding book to user library:", libraryError);
        // Don't throw here, the main action succeeded
      }
    }
  } catch (error) {
    console.error("takeBookFromBox error:", error);
    throw error;
  }
}

// Remove book from box (for box owners)
export async function removeBookFromBox(
  bookBoxBookId: string,
  userId: string
): Promise<void> {
  // Get the book details first
  const { data: bookBoxBook, error: fetchError } = await supabase
    .from("book_box_books")
    .select(
      `
      *,
      books(*)
    `
    )
    .eq("id", bookBoxBookId)
    .single();

  if (fetchError) throw fetchError;

  // Update the book as taken/removed
  const { error: updateError } = await supabase
    .from("book_box_books")
    .update({
      is_available: false,
      taken_by_user_id: userId,
      date_taken: new Date().toISOString(),
    })
    .eq("id", bookBoxBookId);

  if (updateError) throw updateError;

  // Create activity record
  await supabase.from("book_box_activity").insert({
    book_box_id: bookBoxBook.book_box_id,
    book_id: bookBoxBook.book_id,
    user_id: userId,
    activity_type: "book_removed",
    created_at: new Date().toISOString(),
  });
}

// Get book box by ID with full details
export async function getBookBoxById(boxId: string): Promise<NearbyBox | null> {
  const { data: box, error } = await supabase
    .from("book_boxes")
    .select(
      `
      *,
      profiles!book_boxes_creator_id_fkey(username)
    `
    )
    .eq("id", boxId)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null; // Not found
    throw error;
  }

  // Get book counts
  const { data: bookCounts } = await supabase
    .from("book_box_books")
    .select("id, is_available")
    .eq("book_box_id", boxId);

  const totalBooks = bookCounts?.length || 0;
  const availableBooks =
    bookCounts?.filter((book) => book.is_available).length || 0;

  return {
    ...box,
    distance_km: 0, // Distance not relevant when fetching by ID
    available_books_count: availableBooks,
    total_books_count: totalBooks,
    creator_username: (box.profiles as any)?.username || "Unknown",
  };
}

// Get user's book boxes
export async function getUserBookBoxes(userId: string): Promise<BookBox[]> {
  const { data, error } = await supabase
    .from("book_boxes")
    .select("*")
    .eq("creator_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

// Get recent activity for a book box
export async function getBoxActivity(boxId: string, limit: number = 10) {
  const { data, error } = await supabase
    .from("book_box_activity")
    .select(
      `
      *,
      profiles!book_box_activity_user_id_fkey(username),
      books(title, authors)
    `
    )
    .eq("book_box_id", boxId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

// Search book boxes by name or description
export async function searchBookBoxes(
  query: string,
  userLat?: number,
  userLon?: number
): Promise<NearbyBox[]> {
  const { data: boxes, error } = await supabase
    .from("book_boxes")
    .select(
      `
      *,
      profiles!book_boxes_creator_id_fkey(username)
    `
    )
    .eq("is_active", true)
    .or(`name.ilike.%${query}%,description.ilike.%${query}%`);

  if (error) throw error;

  if (!boxes || boxes.length === 0) {
    return [];
  }

  const results: NearbyBox[] = [];

  for (const box of boxes) {
    // Calculate distance if user location provided
    const distance =
      userLat && userLon
        ? calculateDistance(userLat, userLon, box.latitude, box.longitude)
        : 0;

    // Get book counts
    const { data: bookCounts } = await supabase
      .from("book_box_books")
      .select("id, is_available")
      .eq("book_box_id", box.id);

    const totalBooks = bookCounts?.length || 0;
    const availableBooks =
      bookCounts?.filter((book) => book.is_available).length || 0;

    results.push({
      ...box,
      distance_km: distance,
      available_books_count: availableBooks,
      total_books_count: totalBooks,
      creator_username: (box.profiles as any)?.username || "Unknown",
    });
  }

  // Sort by distance if location provided, otherwise by creation date
  if (userLat && userLon) {
    return results.sort((a, b) => a.distance_km - b.distance_km);
  } else {
    return results.sort(
      (a, b) =>
        new Date(b.created_at || 0).getTime() -
        new Date(a.created_at || 0).getTime()
    );
  }
}
