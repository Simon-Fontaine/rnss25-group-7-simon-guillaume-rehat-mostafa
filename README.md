# Bookworm

A community-driven book tracking and local book-sharing mobile app built with React Native, Expo, TypeScript, and Supabase.

Developed in a **3-day sprint** during the 10-day Cross-Platform App Development Summer School at **Seneca Polytechnic** (Toronto, July 2025) by a 4-person international team: Mostafa Shahrabadi, Rehatpreet Kaur (Canada), Simon Fontaine, and Guillaume Delferiere (Belgium).

<p align="center">
  <img src="assets/images/icon.png" alt="Bookworm app icon" width="160" />
</p>

## Demo

- **Demo video:** [Watch on YouTube](https://youtu.be/A4a4fkZdzzU)

## Features

- **Personal library (4 lists):** organise books across *Read*, *Reading*, *To Read*, and *Wishlist*, with ratings and reviews.
- **Annual reading goals:** set a yearly book target and track progress from the profile view.
- **Interactive book-box map:** locate nearby community book boxes on a map with GPS positioning, adjustable search radius, live inventory, and box creation.
- **Book search & discovery:** search and filter books via the Google Books API, view details, and add titles to a personal list or a physical book box in one tap.
- **Accounts & profiles:** email authentication with verification, profile setup, and avatar uploads backed by Supabase.

## Screenshots

| Discover | Interactive Map | Book Box | Profile & Lists |
|---|---|---|---|
| ![Discover page](screenshots/img5.png) | ![Map page](screenshots/img6.png) | ![Book box details](screenshots/img7.png) | ![Profile page](screenshots/img10.png) |

| Search | Book Details | Add to Library | Create Book Box |
|---|---|---|---|
| ![Book search](screenshots/img11.png) | ![Book detail page](screenshots/img12.png) | ![Add book to library](screenshots/img14.png) | ![Create book box](screenshots/img9.png) |

## Tech Stack

- **Mobile:** React Native, Expo (SDK 53), TypeScript, Expo Router, NativeWind (Tailwind CSS), TanStack Query (`@tanstack/react-query`), `react-native-maps`, Expo Location.
- **Backend & database:** Supabase (Auth, PostgreSQL with Row Level Security, Storage).
- **External APIs:** Google Books API (search and metadata) and Google Places API (address autocomplete).

## Database Schema (Supabase)

- `profiles` — user profiles and settings
- `books` — book metadata fetched from Google Books
- `user_books` — user library entries (`read`, `reading_list`, `to_read`, `wishlist`)
- `reading_goals` — annual reading targets
- `book_boxes`, `book_box_books`, `book_box_activity` — physical book-sharing boxes, inventory, and activity logs

## Getting Started

Prerequisites: Node.js 18+, npm, Expo Go (or an iOS Simulator / Android Emulator), a Supabase project, and Google Books / Places API keys.

```bash
git clone https://github.com/Simon-Fontaine/rnss25-group-7-simon-guillaume-rehat-mostafa.git
cd rnss25-group-7-simon-guillaume-rehat-mostafa
npm install
cp .env.example .env
```

Fill in `.env`:

```env
EXPO_PUBLIC_SUPABASE_URL="your-supabase-url"
EXPO_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
EXPO_PUBLIC_GOOGLE_BOOKS_API_KEY="your-google-books-api-key"
EXPO_PUBLIC_GOOGLE_PLACES_API_KEY="your-google-places-api-key"
```

Start the development server:

```bash
npm start
# or
npm run ios
npm run android
```

## License

Built for educational purposes during the Seneca Polytechnic React Native Summer School (July 2025).
