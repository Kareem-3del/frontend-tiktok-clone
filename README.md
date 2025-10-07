# VideoVibe - TikTok-like Social Video Platform

A complete, production-ready TikTok-like social video platform built with Next.js 14+, TypeScript, and modern React patterns.

## Features

### Mobile-First Design
- **Bottom Navigation**: TikTok-style mobile navigation with Home, Following, Upload, Explore, and Profile tabs
- **Mobile Header**: Clean header with logo, page title, and integrated search
- **Responsive Layout**: Seamlessly adapts from mobile to desktop
- **Touch Optimizations**: Touch-friendly interactions and gestures
- **Safe Area Support**: Properly handles device notches and system UI

### Video Experience
- **Full-Screen Videos**: Immersive, full-screen video viewing
- **Double-Tap to Like**: Instagram/TikTok-style double-tap gesture with heart animation
- **Swipe Gestures**: Natural swipe controls for navigation
- **Auto-Play**: Videos automatically play when in viewport
- **Pull-to-Refresh**: Swipe down to refresh the feed
- **Infinite Scroll**: Seamless loading of more content
- **Smooth Snap Scrolling**: Videos snap to full screen on mobile

### Explore Page
- **Trending Videos Grid**: Browse popular videos in responsive grid
- **Trending Hashtags**: Discover trending hashtags with statistics
- **Category Filter**: Filter by Music, Comedy, Sports, Education, and more
- **Infinite Scroll**: Load more content as you scroll
- **Video Thumbnails**: Preview videos with view and like counts

### Interactions
- **Like/Unlike**: Optimistic UI updates for instant feedback
- **Comments System**: Full comment system with replies
- **Share Functionality**: Share via Copy Link, WhatsApp, Facebook, Twitter, Email
- **Follow/Unfollow**: Follow creators to see their content
- **User Profiles**: View user profiles with their videos

### UI/UX Polish
- **Loading Skeletons**: Professional shimmer loading states
- **Empty States**: Helpful messages when no content available
- **Error States**: Clear error messages with retry options
- **Smooth Animations**: Transitions, fades, and micro-interactions
- **Heart Animation**: Satisfying double-tap like animation
- **Touch Feedback**: Visual feedback on mobile interactions

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Form Handling**: React Hook Form + Zod
- **UI Components**: Radix UI
- **HTTP Client**: Axios
- **Icons**: Lucide React

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Backend API running (see backend documentation)

### Installation

```bash
# Install dependencies
npm install

# Create environment file (optional)
cp .env.example .env.local

# Update .env.local with your backend API URL if needed
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### Development

```bash
# Run development server
npm run dev

# Open http://localhost:3000
```

### Build for Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

### Lint

```bash
# Run ESLint
npm run lint
```

## API Integration

The frontend expects a REST API at `http://localhost:3000` with the following endpoints:

### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `GET /auth/me` - Get current user

### Videos
- `GET /videos/feed/for-you` - Personalized feed
- `GET /videos/feed/following` - Following feed
- `GET /videos/trending` - Trending videos
- `GET /videos/:id` - Get single video
- `POST /videos` - Upload video
- `DELETE /videos/:id` - Delete video
- `POST /videos/:id/like` - Like video
- `DELETE /videos/:id/like` - Unlike video
- `GET /videos/search` - Search videos
- `GET /videos/user/:userId` - Get user videos

### Explore
- `GET /hashtags/trending` - Trending hashtags
- `GET /categories` - Available categories
- `GET /videos/category/:slug` - Videos by category
- `GET /videos/hashtag/:tag` - Videos by hashtag

### Comments
- `GET /comments/video/:videoId` - Get video comments
- `POST /comments` - Create comment
- `POST /comments/:id/like` - Like comment

### Users
- `GET /users/:id` - Get user profile
- `POST /users/:id/follow` - Follow user
- `DELETE /users/:id/follow` - Unfollow user

## Project Structure

```
src/
├── app/                      # Next.js app router pages
├── components/               # React components
│   ├── layout/              # Layout components
│   ├── video/               # Video components
│   ├── feed/                # Feed components
│   ├── explore/             # Explore components
│   ├── comment/             # Comment components
│   └── ui/                  # UI components
├── hooks/                   # Custom React hooks
├── lib/                     # Libraries and utilities
│   ├── api/                 # API client and services
│   └── utils/               # Utility functions
├── store/                   # Zustand stores
└── types/                   # TypeScript types
```

## Key Features

### Mobile Navigation
The app features a TikTok-style bottom navigation bar on mobile with 5 tabs. On desktop, it shows a sidebar and top navigation.

### Video Feed
Full-screen videos with auto-play, infinite scroll, and snap scrolling. Videos automatically play when they come into view.

### Double-Tap to Like
Tap anywhere on the video twice quickly to like it, just like TikTok and Instagram.

### Explore Page
Discover trending videos, hashtags, and browse by categories. Features a responsive grid layout with infinite scroll.

### Share Videos
Share videos via WhatsApp, Facebook, Twitter, Email, or copy the link to clipboard.

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- iOS Safari 14+
- Chrome Mobile

## Performance

- First Load JS: ~102 KB (gzipped)
- Route-based code splitting
- Automatic image optimization
- Lazy loading components
- Prefetching routes

## License

This project is licensed under the MIT License.

---

Built with Next.js, TypeScript, and Tailwind CSS
