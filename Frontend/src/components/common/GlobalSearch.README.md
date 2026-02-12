# Global Search Component

## Overview
Advanced global search functionality with keyboard shortcuts, category filtering, and comprehensive search across documents, queries, and actions.

## Features

### 🔍 Search Capabilities
- **Documents Search**: Search through all uploaded documents by filename or category
- **Query History Search**: Find past queries and conversations
- **Quick Actions**: Access common actions like starting new chats, browsing documents
- **Real-time Filtering**: Instant results as you type

### ⌨️ Keyboard Shortcuts
- `Cmd+K` / `Ctrl+K` - Open search modal
- `↑` / `↓` - Navigate through results
- `Enter` - Select highlighted result
- `Esc` - Close search modal

### 🎯 Category Filters
- **All**: Search across all categories
- **Documents**: Filter to documents only
- **Queries**: Filter to query history only
- **Actions**: Filter to quick actions only

### 🎨 UI Features
- Modern modal design with backdrop blur
- Keyboard navigation with visual feedback
- Result count display
- Empty state handling
- Responsive design (mobile + desktop)

## Usage

The search is automatically integrated into the TopBar component and can be triggered:
1. Click the search bar in the header
2. Press `Cmd+K` (Mac) or `Ctrl+K` (Windows/Linux)
3. Click the mobile search icon (on small screens)

## Technical Details

### Dependencies
- React hooks (useState, useEffect, useRef, useMemo)
- React Router for navigation
- Zustand stores (chatStore, authStore)
- Custom hooks (useDocuments, useQueryHistory)
- React Icons

### Performance
- Memoized search results for optimal performance
- Debounced search (instant but efficient)
- Lazy loading of search data

## Future Enhancements
- Search result highlighting
- Recent searches history
- Search suggestions/autocomplete
- Advanced filters (date range, file type, etc.)
- Search analytics
