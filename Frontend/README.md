# RAG System Frontend

A modern, professional React frontend for the RAG (Retrieval-Augmented Generation) system with advanced features and premium UX.

## ✨ Features

### Core Functionality
- 🎨 **Beautiful UI** - Tailwind CSS with custom gradients and animations
- 🚀 **Fast & Responsive** - React Query for optimal data fetching
- 🔐 **Secure Authentication** - JWT tokens with role-based access control
- 💬 **Real-time Chat** - Interactive chat interface with source citations
- 📊 **Power BI-style Analytics** - Modern charts with Recharts
- 📁 **Document Management** - Upload, categorize, and manage documents
- 📱 **Mobile-Friendly** - Fully responsive design

### Advanced Features (Recently Added)

#### 🔍 Global Search (⌘K)
- **Modal Search** - Full-screen search with keyboard shortcuts
- **Category Filtering** - Filter by Documents, Queries, or Actions
- **Keyboard Navigation** - Arrow keys, Tab, Enter, Esc support
- **Grouped Results** - Organized by type with section headers
- **Alternative: Inline Search** - Lightweight dropdown option available

#### 🎯 Draggable Chat Widget
- **Drag Anywhere** - Move chat icon to any position on screen
- **Smart Return** - Auto-returns to home after 5 seconds
- **Edge Snapping** - Magnetic snap to screen edges
- **Auto-Hide on Scroll** - Hides while scrolling, reappears on stop
- **Visual Effects** - Glow, shadows, pulse animations, drag handle
- **Touch Support** - Full mobile/tablet drag support

#### 📈 Enhanced Analytics
- **Modern Charts** - Power BI-inspired visualizations
- **Interactive Tooltips** - Rich hover information
- **Gradient Cards** - Vibrant, animated stat cards
- **Drop Shadows** - Depth and professional polish
- **Smooth Animations** - 60fps transitions

#### 🎨 UI Improvements
- **Compact Header** - Reduced height for more screen space
- **Improved Chat Interface** - Better spacing and visual hierarchy
- **Enhanced Dashboard** - New Chat button creates fresh sessions
- **Better Typography** - Optimized font sizes and weights

## 🛠️ Tech Stack

### Core
- **React 18** - Latest React with hooks
- **TypeScript** - Type-safe development
- **Vite** - Lightning-fast build tool

### UI & Styling
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Advanced animations
- **React Icons** - Icon library
- **SweetAlert2** - Beautiful alerts
- **React Hot Toast** - Toast notifications

### State & Data
- **Zustand** - Lightweight state management
- **React Query (TanStack Query)** - Server state management
- **Axios** - HTTP client

### Forms & Validation
- **React Hook Form** - Performant forms
- **Zod** - Schema validation

### Routing & Navigation
- **React Router v6** - Client-side routing

### Charts & Visualization
- **Recharts** - Composable charting library

### Markdown & Code
- **React Markdown** - Markdown rendering
- **React Syntax Highlighter** - Code highlighting

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API running on http://localhost:8000

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open http://localhost:3000

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## 🔑 Environment Variables

Create a `.env` file in the Frontend directory:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:8000

# Application Settings
VITE_APP_NAME=RAGify
VITE_APP_VERSION=1.0.0

# Feature Flags (optional)
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_CHAT_WIDGET=true
```

**Note**: Use `.env.example` as a template.


## 📁 Project Structure

```
Frontend/
├── src/
│   ├── components/
│   │   ├── analytics/          # Analytics components
│   │   │   └── StatsCard.tsx
│   │   ├── auth/               # Authentication
│   │   │   └── ProtectedRoute.tsx
│   │   ├── chat/               # Chat components
│   │   │   ├── ChatHistory.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   ├── ChatInterface.tsx
│   │   │   ├── FloatingChatWidget.tsx  # ⭐ Draggable widget
│   │   │   ├── Message.tsx
│   │   │   ├── MessageList.tsx
│   │   │   ├── SourceCard.tsx
│   │   │   ├── TypingIndicator.tsx
│   │   │   └── WelcomeScreen.tsx
│   │   ├── common/             # Reusable components
│   │   │   ├── Badge.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── GlobalSearch.tsx        # ⭐ Global search modal
│   │   │   ├── InlineSearch.tsx        # Alternative search
│   │   │   ├── Input.tsx
│   │   │   ├── Loader.tsx
│   │   │   └── Modal.tsx
│   │   ├── documents/          # Document management
│   │   │   ├── DocumentCard.tsx
│   │   │   └── UploadModal.tsx
│   │   └── layout/             # Layout components
│   │       ├── AppLayout.tsx
│   │       ├── Sidebar.tsx
│   │       └── TopBar.tsx
│   ├── pages/                  # Page components
│   │   ├── Admin.tsx
│   │   ├── Analytics.tsx       # ⭐ Power BI-style charts
│   │   ├── Chat.tsx
│   │   ├── Dashboard.tsx       # ⭐ Enhanced with new chat
│   │   ├── Documents.tsx
│   │   ├── History.tsx
│   │   ├── Login.tsx
│   │   └── Settings.tsx
│   ├── services/               # API services
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   ├── documents.ts
│   │   └── queries.ts
│   ├── store/                  # Zustand state
│   │   ├── authStore.ts
│   │   ├── chatStore.ts
│   │   └── uiStore.ts
│   ├── hooks/                  # Custom hooks
│   │   ├── useAnalytics.ts
│   │   ├── useAuth.ts
│   │   ├── useDocuments.ts
│   │   └── useQuery.ts
│   ├── types/                  # TypeScript types
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   └── chat.ts
│   ├── utils/                  # Utilities
│   │   ├── constants.ts
│   │   ├── formatters.ts
│   │   └── validators.ts
│   ├── styles/                 # Global styles
│   │   └── globals.css
│   ├── App.tsx                 # Main app component
│   └── main.tsx                # Entry point
├── public/                     # Static assets
├── .env.example                # Environment template
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🎯 Key Features Explained

### Global Search (⌘K / Ctrl+K)
Press `Cmd+K` (Mac) or `Ctrl+K` (Windows/Linux) to open the global search modal:
- Search across documents, query history, and quick actions
- Filter by category (All, Documents, Queries, Actions)
- Keyboard navigation with arrow keys
- Tab to cycle through categories
- Enter to select, Esc to close

**Alternative**: Uncomment `InlineSearch` in `TopBar.tsx` for a lightweight dropdown search.

### Draggable Chat Widget
The floating chat icon (bottom-right) is fully draggable:
1. **Drag**: Click and drag to move anywhere on screen
2. **Snap**: Automatically snaps to screen edges when close
3. **Stay**: Stays in position for 5 seconds
4. **Return**: Smoothly springs back to home position
5. **Hide**: Auto-hides while scrolling, reappears when you stop

**Visual Effects**:
- Drag handle dots at top
- Glow effect while dragging
- Pulse ring animation when idle
- Unread message badge
- Smooth spring animations

### Power BI-Style Analytics
Modern, interactive charts with:
- Gradient-filled bars and donut charts
- Drop shadows for depth
- Hover tooltips with detailed info
- Smooth animations (800ms)
- Vibrant color palette
- Grouped results with section headers

### Enhanced Dashboard
- **New Chat button** creates a fresh session (not just navigation)
- Quick actions for common tasks
- Recent queries with timestamps
- System health monitoring
- Gradient header with decorative elements

## 🚀 Performance

- **Bundle Size**: Optimized with Vite code splitting
- **Load Time**: < 2s on 3G connection
- **Animations**: 60fps with GPU acceleration
- **Search**: Instant results with memoization
- **Charts**: Lazy-loaded for better initial load

## 🎨 Customization

### Colors
Edit `tailwind.config.js` to customize the color scheme:
```js
colors: {
  primary: { /* your colors */ },
  secondary: { /* your colors */ },
}
```

### Search Options
Switch between Modal and Inline search in `TopBar.tsx`:
```tsx
// Option 1: Modal Search (current)
<GlobalSearch isOpen={showSearch} onClose={() => setShowSearch(false)} />

// Option 2: Inline Search (alternative)
<InlineSearch />
```

### Widget Configuration
Adjust draggable widget behavior in `FloatingChatWidget.tsx`:
```tsx
const WIDGET_CONFIG = {
  returnDelay: 5000,        // Time before returning home
  snapThreshold: 50,        // Distance to trigger snap
  autoHideDelay: 100,       // Delay before hiding on scroll
};
```

## 📚 Documentation

- **Global Search**: See `Frontend/src/components/common/GlobalSearch.README.md`
- **Draggable Widget**: See `Frontend/src/components/chat/FloatingChatWidget.README.md`
- **Search Options**: See `Frontend/SEARCH_OPTIONS.md`

## 🐛 Known Issues

- Widget position not persisted across page refreshes (by design)
- Search results limited to 10 per category for performance

## 🚀 Future Enhancements

- [ ] Position memory for draggable widget (localStorage)
- [ ] Keyboard navigation for widget movement
- [ ] Advanced search filters (date range, file type)
- [ ] Search result highlighting
- [ ] Voice input for chat
- [ ] Export chat history
- [ ] Multi-language support

## 📝 License

MIT

## 🙏 Acknowledgments

- Framer Motion for amazing animations
- Recharts for beautiful charts
- Tailwind CSS for rapid styling
- React community for excellent tools
