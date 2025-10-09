# 📚 Bookworm

**A community-driven book sharing mobile app built with React Native and Expo**

Bookworm combines personal book tracking with community sharing through mapped book exchange locations, creating a unique social reading experience.

<div align="center">
<img src="assets/images/icon.png" alt="Bookworm App Icon" width="300">
</div>

## 🌟 Overview

This project was developed in **3 days** during a **10-day Cross-Platform App Development Summer Camp at Seneca Polytechnic** by an international team of 4 developers:

- 🇨🇦 **2 developers from Canada:**
  - Mostafa Shahrabadi
  - Rehatpreet Kaur
- 🇧🇪 **2 developers from Belgium:**
  - Simon Fontaine
  - Guillaume Delferiere

Despite the short timeframe, we successfully built a fully functional book sharing platform that addresses the real problem of disconnected reading communities.

## 🎯 The Problem We Solved

> **"Disconnected reading communities"** - Readers in the same area have few ways to connect and share recommendations.

Traditional book sharing relies on:

- Separate apps like Goodreads for tracking
- Physical notebooks or spreadsheets for personal collections
- Word-of-mouth for recommendations
- Walking around neighborhoods randomly to discover book boxes

## ✨ Our Solution

Bookworm unifies everything into one seamless experience:

### 📖 **Personal Library Management**

- Track owned, read, and wishlist books with ratings, reviews, and custom tags
- Set and monitor annual reading goals with progress tracking
- Organize books across multiple customizable lists

### 🗺️ **Interactive Map Discovery**

- Browse nearby book boxes on a real-time map with location details and inventory
- Adjustable search radius (1km to 200km+) for exploration
- See available book counts and box creator information

### 📦 **Community Book Sharing**

- Create and maintain book boxes with detailed information
- Add/remove books with condition tracking and notes
- Real-time inventory management and activity logging

### 🔍 **Social Engagement**

- Connect with local readers and share reviews
- Discover recommendations from nearby readers
- Browse curated book collections by genre and popularity

## 🛠️ Technical Stack

### **Frontend**

- **React Native** with Expo SDK 53
- **TypeScript** for type safety
- **NativeWind** (Tailwind CSS) for styling
- **Expo Router** for file-based navigation
- **React Query** for state management and caching

### **Backend & Database**

- **Supabase** for authentication and real-time database
- **PostgreSQL** with Row Level Security (RLS)
- **Supabase Storage** for file uploads (avatars, images)

### **APIs & Services**

- **Google Books API** for book search and metadata
- **Google Places API** for address autocomplete
- **Expo Location** for GPS functionality
- **React Native Maps** for interactive mapping

### **Key Features**

- 🔐 Email authentication with verification
- 📍 Real-time location services
- 🗺️ Interactive maps with custom markers
- 📚 Advanced book search and filtering
- 💾 Offline-capable with smart caching
- 🎨 Modern, responsive UI/UX

## 📱 Core Features

### 🏠 **Discover Page**

- Trending, top-rated, and new release books
- Category filtering (Fiction, Non-Fiction, Mystery, etc.)
- Personalized recommendations
- Quick search access

### 🗺️ **Explore Map**

- Interactive map showing nearby book boxes
- Distance-based filtering with radius selector
- Real-time location tracking
- Box details with inventory and contact info
- Create new book boxes with precise location

### 👤 **Profile & Library**

- Personal reading statistics and achievements
- Organized book collections (Reading, To Read, Read, Wishlist)
- Reading goal tracking with progress visualization
- Customizable profile with avatar upload

### 🔍 **Search & Discovery**

- Comprehensive book search via Google Books API
- Advanced filtering by genre, rating, publication date
- Detailed book information with reviews and previews
- One-click library additions

## 📸 Screenshots

**Create an Account**

<div align="center">
<img src="screenshots/img1.png" alt="Create Account" width="250">
</div>

**Email Verification Sent Page**

<div align="center">
<img src="screenshots/img2.png" alt="mail Verification Sent Message" width="250">
</div>
   
**Sign In Page**  
<div align="center">
<img src="screenshots/img3.png" alt="Sign In Page" width="250">
</div>

**Profile Build Page**

<div align="center">
<img src="screenshots/img4.png" alt="Profile Build Page" width="250">
</div>

**Discover Page**

<div align="center">
<img src="screenshots/img5.png" alt="Discover Page" width="250">
</div>

**Map Page**

<div align="center">
<img src="screenshots/img6.png" alt="Map Page" width="250">
</div>

**Book Box Information Page**

<div align="center">
<img src="screenshots/img7.png" alt="Book Box Information Page" width="250">
</div>

**Add a Book to a Book Box Page**

<div align="center">
<img src="screenshots/img8.png" alt="Add a Book to a Book Box Page" width="250">
</div>

**Create a Book Box Page**

<div align="center">
<img src="screenshots/img9.png" alt="Create a Book Box Page" width="250">
</div>

**Profile Page**

<div align="center">
<img src="screenshots/img10.png" alt="Profile Page" width="250">
</div>

**Book Search Page**

<div align="center">
<img src="screenshots/img11.png" alt="Search Book Page" width="250">
</div>

**Book Detail Page - Top**

<div align="center">
<img src="screenshots/img12.png" alt="Book Detail Page - Top" width="250">
</div>

**Book Detail Page - Bottom**

<div align="center">
<img src="screenshots/img13.png" alt="Book Detail Page - Bottom" width="250">
</div>

**Add Book to a Library**

<div align="center">
<img src="screenshots/img14.png" alt="Add to a Library" width="250">
</div>

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (Mac) or Android Studio
- Supabase account
- Google Cloud Platform account (for APIs)

### Environment Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/bookworm.git
   cd bookworm
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your API keys:

   ```env
   EXPO_PUBLIC_SUPABASE_URL="your-supabase-url"
   EXPO_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
   EXPO_PUBLIC_GOOGLE_BOOKS_API_KEY="your-google-books-api-key"
   EXPO_PUBLIC_GOOGLE_PLACES_API_KEY="your-google-places-api-key"
   ```

4. **Start the development server**

   ```bash
   npm start
   ```

5. **Run on device/simulator**
   ```bash
   npm run ios     # iOS Simulator
   npm run android # Android Emulator
   ```

### API Keys Setup

**Supabase:**

1. Create project at [supabase.com](https://supabase.com)
2. Get URL and anon key from Settings > API
3. Import the database schema (contact team for SQL file)

**Google Books API:**

1. Visit [Google Cloud Console](https://console.cloud.google.com)
2. Enable Books API
3. Create credentials > API Key

**Google Places API:**

1. Enable Places API (New) in Google Cloud Console
2. Use the same API key or create a new one

## 📊 Database Schema

Our Supabase database includes:

- **`profiles`** - User profiles and settings
- **`books`** - Book metadata from Google Books API
- **`user_books`** - User's personal library relationships
- **`book_boxes`** - Physical book sharing locations
- **`book_box_books`** - Books available in each box
- **`book_box_activity`** - Activity logging for community engagement
- **`reading_goals`** - Annual reading goal tracking

## 🔧 Project Structure

```
bookworm/
├── app/                    # Expo Router pages
│   ├── (auth)/            # Authentication screens
│   ├── (protected)/       # Main app screens
│   └── _layout.tsx        # Root layout with providers
├── components/            # Reusable UI components
├── contexts/              # React Context providers
├── hooks/                 # Custom React hooks
├── lib/                   # External API integrations
├── types/                 # TypeScript type definitions
├── utils/                 # Utility functions
└── assets/               # Images and static assets
```

## 🎨 Design Philosophy

- **Mobile-first**: Designed specifically for mobile book enthusiasts
- **Community-driven**: Encourages local book sharing and discovery
- **Intuitive**: Simple, clean interface focusing on core book activities
- **Performance**: Optimized with React Query caching and image optimization
- **Accessibility**: Semantic markup and proper contrast ratios

## 🌟 3-Day Development Highlights

Despite the extremely tight timeline, our international team achieved:

✅ **Complete authentication system** with email verification  
✅ **Full CRUD operations** for books, profiles, and book boxes  
✅ **Real-time map integration** with location services  
✅ **Google Books API integration** with advanced search  
✅ **Responsive UI** with modern design patterns  
✅ **Cross-platform compatibility** (iOS/Android)  
✅ **Database design** with proper relationships and security  
✅ **File upload system** for avatars and images  
✅ **Query optimization** with React Query caching  
✅ **Error handling** and user feedback systems

## 🤝 International Team Collaboration

Working across time zones (Canada 🇨🇦 & Belgium 🇧🇪) taught us:

- **Effective communication** through clear documentation and comments
- **Modular development** allowing parallel feature work
- **Git workflow management** with proper branching strategies
- **Real-time collaboration** using shared development tools
- **Cultural exchange** of development practices and approaches

## 🔮 Future Enhancements

- 📱 **Push notifications** for book box activity
- 🏆 **Achievement system** and reading badges
- 👥 **Friend system** and social features
- 📊 **Advanced analytics** and reading insights
- 🎯 **Book recommendations** based on reading history
- 🌐 **Offline mode** with data synchronization
- 📝 **Book reviews** and community ratings
- 🎨 **Theming system** and customization options

## 📄 License

This project was created for educational purposes during a React Native summer camp.

## 🙏 Acknowledgments

- **React Native Summer Camp organizers** for the incredible learning experience
- **Supabase** for providing an excellent backend-as-a-service platform
- **Google Books API** for comprehensive book metadata
- **Expo team** for making React Native development accessible
- **Our international team** for the amazing collaboration across continents

---

**Built with ❤️ in 3 days by developers from Canada 🇨🇦 and Belgium 🇧🇪**

_Team: Simon, Guillaume, Rehat, Mostafa_
