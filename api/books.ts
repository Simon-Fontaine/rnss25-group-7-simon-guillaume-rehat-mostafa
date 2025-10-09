import { GoogleBook } from "@/lib/googleBooks";
import { supabase } from "@/lib/supabase";
import { Tables } from "@/types/database.types";

function normalizePublishedDate(date?: string | null): string | null {
  if (!date) return null;
  const parts = date.split("-");
  if (parts.length === 1 && /^\d{4}$/.test(parts[0])) {
    return `${parts[0]}-01-01`;
  }
  if (parts.length === 2 && /^\d{4}$/.test(parts[0])) {
    const month = parts[1].padStart(2, "0");
    return `${parts[0]}-${month}-01`;
  }
  return date;
}

export type UserBook = Tables<"user_books"> & {
  book: Tables<"books">;
};

export interface BookStats {
  readCount: number;
  readingCount: number;
  toReadCount: number;
  wishlistCount: number;
  totalCount: number;
}

// Fetch user books by list type
export async function fetchUserBooks(
  userId: string,
  listType: string
): Promise<UserBook[]> {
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
    .order("book(title)", { ascending: true });

  if (error) throw error;
  return data || [];
}

// Fetch all user books
export async function fetchAllUserBooks(userId: string): Promise<UserBook[]> {
  const { data, error } = await supabase
    .from("user_books")
    .select(
      `
      *,
      book:books(*)
    `
    )
    .eq("user_id", userId)
    .order("book(title)", { ascending: true });

  if (error) throw error;
  return data || [];
}

// Fetch user stats
export async function fetchUserStats(userId: string): Promise<BookStats> {
  const [readResult, readingResult, toReadResult, wishlistResult] =
    await Promise.all([
      supabase
        .from("user_books")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("list_type", "read_list"),
      supabase
        .from("user_books")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("list_type", "reading_list"),
      supabase
        .from("user_books")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("list_type", "to_read"),
      supabase
        .from("user_books")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("list_type", "wishlist"),
    ]);

  return {
    readCount: readResult.count || 0,
    readingCount: readingResult.count || 0,
    toReadCount: toReadResult.count || 0,
    wishlistCount: wishlistResult.count || 0,
    totalCount:
      (readResult.count || 0) +
      (readingResult.count || 0) +
      (toReadResult.count || 0) +
      (wishlistResult.count || 0),
  };
}

// Check if user has a book
export async function checkUserBook(
  userId: string,
  googleBooksId: string
): Promise<{
  isInLibrary: boolean;
  listType?: string;
  rating?: number;
  userBookId?: string;
}> {
  const { data: existingBook } = await supabase
    .from("books")
    .select("id")
    .eq("google_books_id", googleBooksId)
    .single();

  if (!existingBook) {
    return { isInLibrary: false };
  }

  const { data: userBook } = await supabase
    .from("user_books")
    .select("id, list_type, rating")
    .eq("user_id", userId)
    .eq("book_id", existingBook.id)
    .single();

  if (!userBook) {
    return { isInLibrary: false };
  }

  return {
    isInLibrary: true,
    listType: userBook.list_type,
    rating: userBook.rating,
    userBookId: userBook.id,
  };
}

// Add book to database
export async function addBookToDatabase(
  googleBook: GoogleBook
): Promise<string> {
  const isbn13 = googleBook.volumeInfo.industryIdentifiers?.find(
    (id) => id.type === "ISBN_13"
  )?.identifier;
  const isbn10 = googleBook.volumeInfo.industryIdentifiers?.find(
    (id) => id.type === "ISBN_10"
  )?.identifier;

  const getBestImageUrl = (imageLinks?: any) => {
    if (!imageLinks) return null;
    return (
      imageLinks.thumbnail ||
      imageLinks.large ||
      imageLinks.medium ||
      imageLinks.smallThumbnail
    )?.replace("http://", "https://");
  };

  const { data: newBook, error } = await supabase
    .from("books")
    .insert({
      google_books_id: googleBook.id,
      title: googleBook.volumeInfo.title,
      authors: googleBook.volumeInfo.authors || [],
      description: googleBook.volumeInfo.description,
      thumbnail_url: getBestImageUrl(googleBook.volumeInfo.imageLinks),
      published_date: normalizePublishedDate(
        googleBook.volumeInfo.publishedDate
      ),
      page_count: googleBook.volumeInfo.pageCount,
      categories: googleBook.volumeInfo.categories,
      language: googleBook.volumeInfo.language,
      isbn_13: isbn13,
      isbn_10: isbn10,
      preview_link: googleBook.volumeInfo.previewLink,
      info_link: googleBook.volumeInfo.infoLink,
    })
    .select()
    .single();

  if (error) throw error;
  return newBook.id;
}

// Add or update book in user's library
export async function addOrUpdateUserBook(
  userId: string,
  googleBook: GoogleBook,
  listType: string
): Promise<void> {
  // Check if book exists in our database
  let { data: existingBook } = await supabase
    .from("books")
    .select("id")
    .eq("google_books_id", googleBook.id)
    .single();

  let bookId: string;

  if (!existingBook) {
    // Add book to database first
    bookId = await addBookToDatabase(googleBook);
  } else {
    bookId = existingBook.id;
  }

  // Check if user already has this book
  const { data: existingUserBook } = await supabase
    .from("user_books")
    .select("id, list_type")
    .eq("user_id", userId)
    .eq("book_id", bookId)
    .single();

  if (existingUserBook) {
    // Update existing record
    const { error } = await supabase
      .from("user_books")
      .update({
        list_type: listType,
        date_added: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", existingUserBook.id);

    if (error) throw error;
  } else {
    // Create new record
    const { error } = await supabase.from("user_books").insert({
      user_id: userId,
      book_id: bookId,
      list_type: listType,
      date_added: new Date().toISOString(),
    });

    if (error) throw error;
  }
}

// Update user book
export async function updateUserBook(
  userBookId: string,
  updates: Partial<Tables<"user_books">>
): Promise<void> {
  const { error } = await supabase
    .from("user_books")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userBookId);

  if (error) throw error;
}

// Remove book from library
export async function removeBookFromLibrary(
  userId: string,
  googleBooksId: string
): Promise<void> {
  const { data: existingBook } = await supabase
    .from("books")
    .select("id")
    .eq("google_books_id", googleBooksId)
    .single();

  if (existingBook) {
    const { error } = await supabase
      .from("user_books")
      .delete()
      .eq("user_id", userId)
      .eq("book_id", existingBook.id);

    if (error) throw error;
  }
}

// Remove user book by ID
export async function removeUserBook(userBookId: string): Promise<void> {
  const { error } = await supabase
    .from("user_books")
    .delete()
    .eq("id", userBookId);

  if (error) throw error;
}

// Fetch reading goal
export async function fetchReadingGoal(userId: string, year: number) {
  const { data: goalData, error: goalError } = await supabase
    .from("reading_goals")
    .select("*")
    .eq("user_id", userId)
    .eq("year", year)
    .single();

  if (goalError && goalError.code !== "PGRST116") {
    throw goalError;
  }

  // Count books read this year
  const { data: booksData, error: booksError } = await supabase
    .from("user_books")
    .select("date_finished")
    .eq("user_id", userId)
    .eq("list_type", "read_list")
    .not("date_finished", "is", null);

  if (booksError) throw booksError;

  const booksThisYear =
    booksData?.filter((book) => {
      if (!book.date_finished) return false;
      return new Date(book.date_finished).getFullYear() === year;
    }).length || 0;

  return {
    goal: goalData,
    currentBooksRead: booksThisYear,
  };
}

// Create or update reading goal
export async function upsertReadingGoal(
  userId: string,
  year: number,
  targetBooks: number,
  currentBooks: number
) {
  const { data: existingGoal } = await supabase
    .from("reading_goals")
    .select("id")
    .eq("user_id", userId)
    .eq("year", year)
    .single();

  if (existingGoal) {
    const { error } = await supabase
      .from("reading_goals")
      .update({
        target_books: targetBooks,
        current_books: currentBooks,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existingGoal.id);

    if (error) throw error;
  } else {
    const { error } = await supabase.from("reading_goals").insert({
      user_id: userId,
      year: year,
      target_books: targetBooks,
      current_books: currentBooks,
    });

    if (error) throw error;
  }
}
