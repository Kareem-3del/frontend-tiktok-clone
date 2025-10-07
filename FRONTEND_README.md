# VideoVibe Frontend

TikTok-like social video platform built with Next.js 14+, TypeScript, and TailwindCSS.

## Features Implemented

### Core Features
- ✅ User Authentication (Login/Register)
- ✅ Video Feed (For You & Following)
- ✅ Video Player with Controls
- ✅ User Profiles
- ✅ Video Upload
- ✅ Search (Videos & Users)
- ✅ Comment System
- ✅ Like/Unlike Videos
- ✅ Follow/Unfollow Users

### Pages
- `/` - For You feed
- `/following` - Following feed
- `/login` - Login page
- `/register` - Registration page
- `/profile/[username]` - User profile
- `/upload` - Video upload
- `/search` - Search page
- `/explore` - Explore page (placeholder)

## Tech Stack

- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript
- **Styling**: TailwindCSS v4
- **State Management**: Zustand
- **Data Fetching**: TanStack React Query
- **Forms**: React Hook Form + Zod
- **UI Components**: Radix UI
- **Icons**: Lucide React

## Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── (auth)/            # Auth pages (login, register)
│   ├── profile/           # User profile pages
│   ├── upload/            # Video upload page
│   ├── search/            # Search page
│   ├── following/         # Following feed
│   ├── explore/           # Explore page
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page (For You feed)
│   └── globals.css        # Global styles
├── components/
│   ├── comment/           # Comment components
│   ├── feed/              # Feed components
│   ├── layout/            # Layout components (Navbar, Sidebar)
│   ├── providers/         # React providers
│   ├── ui/                # Reusable UI components
│   └── video/             # Video player & card components
├── lib/
│   ├── api/               # API client and services
│   └── utils/             # Utility functions
├── store/                 # Zustand stores
└── types/                 # TypeScript type definitions
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

3. Run development server:
```bash
npm run dev
```

4. Open [http://localhost:3001](http://localhost:3001)

## API Integration

The frontend connects to the backend API through service files in `src/lib/api/services/`:

- `auth.ts` - Authentication endpoints
- `video.ts` - Video operations
- `user.ts` - User operations
- `comment.ts` - Comment operations

All API calls use Axios with automatic:
- JWT token injection
- 401 redirect to login
- Error handling

## Component Architecture

### Layout Components
- `Navbar` - Top navigation with search and user menu
- `Sidebar` - Left sidebar navigation
- `AppLayout` - Wrapper combining navbar and sidebar

### Video Components
- `VideoPlayer` - Custom video player with controls
- `VideoCard` - Video display with user info and actions
- `VideoFeed` - Infinite scroll feed

### Comment Components
- `CommentSection` - Full comment thread with replies
- Support for nested comments
- Like/delete functionality

## State Management

### Auth Store (Zustand)
```typescript
{
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user, token) => void
  logout: () => void
  updateUser: (user) => void
}
```

### React Query
- Handles all server state
- Automatic caching and refetching
- Optimistic updates for likes/follows

## Styling

Uses TailwindCSS with custom design tokens:
- Primary color: Pink-purple gradient
- Dark mode support
- Mobile-first responsive design
- Custom scrollbar hiding utilities

## Key Features Details

### Video Feed
- Infinite scroll with intersection observer
- Auto-play on view
- Snap scrolling for TikTok-like experience
- Optimistic like updates

### Video Upload
- File validation (type, size)
- Video preview before upload
- Form with title, description, hashtags
- Privacy settings

### User Profile
- User stats (followers, likes, videos)
- Follow/unfollow functionality
- Video grid view
- Tabs for videos and liked videos

### Search
- Tabs for videos and users
- Real-time search results
- User cards with quick actions

### Comments
- Modal dialog interface
- Nested replies support
- Like comments
- Delete own comments
- Real-time updates with React Query

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:3000  # Backend API URL
```

## Build

```bash
npm run build
npm start
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Mobile Support

Fully responsive design optimized for:
- Mobile (320px+)
- Tablet (768px+)
- Desktop (1024px+)

## Future Enhancements

- Direct messaging
- Live streaming
- Video effects and filters
- Push notifications
- Advanced analytics
- Video duets/stitches
- Sound library

## Notes

- Theme colors are CSS variables - easily customizable
- All components use semantic HTML for accessibility
- Images and videos use Next.js optimization
- API responses are typed with TypeScript interfaces
