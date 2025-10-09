const GOOGLE_BOOKS_API = "https://www.googleapis.com/books/v1/volumes";
const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_BOOKS_API_KEY;

export interface GoogleBook {
  id: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    description?: string;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
      large?: string;
      medium?: string;
    };
    publishedDate?: string;
    categories?: string[];
    averageRating?: number;
    ratingsCount?: number;
    pageCount?: number;
    industryIdentifiers?: {
      type: string;
      identifier: string;
    }[];
    previewLink?: string;
    infoLink?: string;
    language?: string;
    publisher?: string;
    printType?: string;
  };
  saleInfo?: {
    buyLink?: string;
    retailPrice?: {
      amount: number;
      currencyCode: string;
    };
  };
}

interface BookSearchParams {
  query: string;
  maxResults?: number;
  startIndex?: number;
  orderBy?: "relevance" | "newest";
  printType?: "all" | "books" | "magazines";
  filter?: "partial" | "full" | "free-ebooks" | "paid-ebooks" | "ebooks";
}

export const BOOK_CATEGORIES = [
  { label: "All", value: "all" },
  { label: "Fiction", value: "fiction" },
  { label: "Non-Fiction", value: "nonfiction" },
  { label: "Mystery", value: "mystery" },
  { label: "Romance", value: "romance" },
  { label: "Sci-Fi", value: "science fiction" },
  { label: "Fantasy", value: "fantasy" },
  { label: "Biography", value: "biography" },
  { label: "History", value: "history" },
  { label: "Self-Help", value: "self help" },
];

class GoogleBooksAPI {
  private cache = new Map<string, { data: any; timestamp: number }>();
  private readonly CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

  private buildUrl(params: BookSearchParams): string {
    const url = new URL(GOOGLE_BOOKS_API);
    url.searchParams.set("q", params.query);
    url.searchParams.set("maxResults", (params.maxResults || 20).toString());

    if (params.startIndex) {
      url.searchParams.set("startIndex", params.startIndex.toString());
    }
    if (params.orderBy) {
      url.searchParams.set("orderBy", params.orderBy);
    }
    if (params.printType) {
      url.searchParams.set("printType", params.printType);
    }
    if (params.filter) {
      url.searchParams.set("filter", params.filter);
    }
    if (API_KEY) {
      url.searchParams.set("key", API_KEY);
    }

    return url.toString();
  }

  private getCachedData(key: string) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }
    return null;
  }

  private setCachedData(key: string, data: any) {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  async searchBooks(params: BookSearchParams): Promise<GoogleBook[]> {
    const cacheKey = JSON.stringify(params);
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const url = this.buildUrl(params);
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Google Books API error: ${response.status}`);
      }

      const data = await response.json();
      const books = data.items || [];

      this.setCachedData(cacheKey, books);
      return books;
    } catch (error) {
      console.error("Error searching books:", error);
      throw error;
    }
  }

  async getBookById(id: string): Promise<GoogleBook | null> {
    const cacheKey = `book_${id}`;
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const url = `${GOOGLE_BOOKS_API}/${id}${API_KEY ? `?key=${API_KEY}` : ""}`;
      const response = await fetch(url);

      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error(`Google Books API error: ${response.status}`);
      }

      const book = await response.json();
      this.setCachedData(cacheKey, book);
      return book;
    } catch (error) {
      console.error("Error fetching book:", error);
      throw error;
    }
  }

  // Get trending books (overall or by category)
  async getTrendingBooks(category?: string): Promise<GoogleBook[]> {
    const currentYear = new Date().getFullYear();

    let baseQueries: string[];
    if (category && category !== "all") {
      baseQueries = [
        `subject:"${category}" bestseller ${currentYear}`,
        `subject:"${category}" popular ${currentYear}`,
        `subject:"${category}" trending`,
      ];
    } else {
      baseQueries = [
        `bestseller ${currentYear}`,
        `popular fiction ${currentYear}`,
        "trending books",
      ];
    }

    try {
      const allBooks: GoogleBook[] = [];

      for (const query of baseQueries.slice(0, 2)) {
        const books = await this.searchBooks({
          query,
          maxResults: 15,
          orderBy: "relevance",
          printType: "books",
        });
        allBooks.push(...books);
      }

      const uniqueBooks = this.removeDuplicates(allBooks);
      return this.sortByPopularity(uniqueBooks).slice(0, 20);
    } catch (error) {
      console.error("Error fetching trending books:", error);
      const fallbackQuery =
        category && category !== "all"
          ? `subject:"${category}" bestseller`
          : "bestseller";

      return this.searchBooks({
        query: fallbackQuery,
        maxResults: 20,
        orderBy: "relevance",
      });
    }
  }

  // Get highest rated books (overall or by category)
  async getHighestRatedBooks(category?: string): Promise<GoogleBook[]> {
    let baseQueries: string[];
    if (category && category !== "all") {
      baseQueries = [
        `subject:"${category}" award winning`,
        `subject:"${category}" highly rated`,
        `subject:"${category}" classic`,
      ];
    } else {
      baseQueries = [
        "award winning literature",
        "classic literature",
        "highly rated books",
      ];
    }

    try {
      const allBooks: GoogleBook[] = [];

      for (const query of baseQueries.slice(0, 3)) {
        const books = await this.searchBooks({
          query,
          maxResults: 15,
          orderBy: "relevance",
          printType: "books",
        });
        allBooks.push(...books);
      }

      const uniqueBooks = this.removeDuplicates(allBooks);
      const ratedBooks = uniqueBooks.filter(
        (book) =>
          book.volumeInfo.averageRating && book.volumeInfo.averageRating >= 3.5
      );

      return ratedBooks
        .sort((a, b) => {
          const ratingA = a.volumeInfo.averageRating || 0;
          const ratingB = b.volumeInfo.averageRating || 0;
          const countA = a.volumeInfo.ratingsCount || 0;
          const countB = b.volumeInfo.ratingsCount || 0;

          if (ratingB !== ratingA) return ratingB - ratingA;
          return countB - countA;
        })
        .slice(0, 20);
    } catch (error) {
      console.error("Error fetching highest rated books:", error);
      const fallbackQuery =
        category && category !== "all"
          ? `subject:"${category}" highly rated`
          : "highly rated fiction";

      return this.searchBooks({
        query: fallbackQuery,
        maxResults: 20,
        orderBy: "relevance",
      });
    }
  }

  // Get new releases (overall or by category)
  async getNewReleases(category?: string): Promise<GoogleBook[]> {
    const currentYear = new Date().getFullYear();
    const lastYear = currentYear - 1;

    let query: string;
    if (category && category !== "all") {
      query = `subject:"${category}" newest:${lastYear}-${currentYear}`;
    } else {
      query = `newest:${lastYear}-${currentYear}`;
    }

    try {
      const books = await this.searchBooks({
        query,
        maxResults: 30,
        orderBy: "newest",
        printType: "books",
      });

      return books
        .filter((book) => {
          if (!book.volumeInfo.publishedDate) return false;
          const publishYear = new Date(
            book.volumeInfo.publishedDate
          ).getFullYear();
          return publishYear >= lastYear;
        })
        .slice(0, 20);
    } catch (error) {
      console.error("Error fetching new releases:", error);
      const fallbackQuery =
        category && category !== "all"
          ? `subject:"${category}" published:${currentYear}`
          : `published:${currentYear}`;

      return this.searchBooks({
        query: fallbackQuery,
        maxResults: 20,
        orderBy: "newest",
      });
    }
  }

  // Get books by category with pagination
  async getBooksByCategory(
    category: string,
    type: "trending" | "top-rated" | "new-releases" | "all" = "all",
    startIndex = 0,
    maxResults = 40
  ): Promise<GoogleBook[]> {
    let query: string;
    let orderBy: "relevance" | "newest" = "relevance";

    switch (type) {
      case "trending":
        query =
          category === "all"
            ? "bestseller trending"
            : `subject:"${category}" bestseller trending`;
        break;
      case "top-rated":
        query =
          category === "all"
            ? "award winning highly rated"
            : `subject:"${category}" award winning highly rated`;
        break;
      case "new-releases":
        const currentYear = new Date().getFullYear();
        query =
          category === "all"
            ? `newest:${currentYear - 1}-${currentYear}`
            : `subject:"${category}" newest:${currentYear - 1}-${currentYear}`;
        orderBy = "newest";
        break;
      default:
        query = category === "all" ? "popular books" : `subject:"${category}"`;
        break;
    }

    return this.searchBooks({
      query,
      maxResults,
      startIndex,
      orderBy,
      printType: "books",
    });
  }

  private removeDuplicates(books: GoogleBook[]): GoogleBook[] {
    const seen = new Set<string>();
    return books.filter((book) => {
      if (seen.has(book.id)) return false;
      seen.add(book.id);
      return true;
    });
  }

  private sortByPopularity(books: GoogleBook[]): GoogleBook[] {
    return books.sort((a, b) => {
      const scoreA = this.calculatePopularityScore(a);
      const scoreB = this.calculatePopularityScore(b);
      return scoreB - scoreA;
    });
  }

  private calculatePopularityScore(book: GoogleBook): number {
    const rating = book.volumeInfo.averageRating || 3;
    const ratingCount = book.volumeInfo.ratingsCount || 0;
    const hasImage = book.volumeInfo.imageLinks?.thumbnail ? 1 : 0;

    return rating * 0.4 + Math.log(ratingCount + 1) * 0.5 + hasImage * 0.1;
  }
}

export const googleBooksAPI = new GoogleBooksAPI();

// Legacy functions for backward compatibility
export const searchBooks = (query: string, maxResults = 20) =>
  googleBooksAPI.searchBooks({ query, maxResults });

export const getBookById = (id: string) => googleBooksAPI.getBookById(id);

export const getTrendingBooks = (category?: string) =>
  googleBooksAPI.getTrendingBooks(category);

export const getHighestRatedBooks = (category?: string) =>
  googleBooksAPI.getHighestRatedBooks(category);

export const getNewReleases = (category?: string) =>
  googleBooksAPI.getNewReleases(category);

export const getBooksByCategory = (
  category: string,
  type?: "trending" | "top-rated" | "new-releases" | "all",
  startIndex?: number,
  maxResults?: number
) => googleBooksAPI.getBooksByCategory(category, type, startIndex, maxResults);
