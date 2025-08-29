# 🗂️ Windows Explorer-like Web Application

A modern, elegant file and folder management web application built with Vue 3 and Clean Architecture principles.

## ✨ Features

### 📁 **Complete File & Folder Management**
- **Hierarchical Folder Structure**: Navigate through unlimited nested folders
- **File Management**: Create, view, and delete files with type recognition
- **Unified View**: Folders and files displayed together in a natural explorer interface
- **Search Functionality**: Search across all folders and files with highlighting

### 🎨 **Modern UI/UX**
- **Elegant Design**: Soft, modern interface with gradient backgrounds and subtle animations
- **Responsive Layout**: Two-panel layout with folder tree and content view
- **Interactive Elements**: Hover effects, smooth transitions, and visual feedback
- **File Type Icons**: Automatic icon assignment based on file extensions

### ⚡ **Advanced Functionality**
- **Expand/Collapse**: Individual folder expansion with global expand/collapse controls
- **Auto-Parent Selection**: New items automatically set to currently selected folder
- **Confirmation Modals**: Safe deletion with custom confirmation dialogs
- **Loading States**: Visual feedback during operations
- **Error Handling**: Comprehensive error management and user feedback

### 🔧 **Technical Excellence**
- **Clean Architecture**: Hexagonal architecture with proper separation of concerns
- **SOLID Principles**: Well-structured, maintainable codebase
- **Component-Based**: Modular Vue 3 components with Composition API
- **API Integration**: RESTful backend integration with proper error handling

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- [Bun](https://bun.sh/) (recommended) or npm

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd explorer-frontend
   ```

2. **Install dependencies**
   ```bash
   bun install
   # or
   npm install
   ```

3. **Start the development server**
   ```bash
   bun run dev
   # or
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` (or the port shown in your terminal)

## 🏗️ Architecture

### Frontend Structure
```
src/
├── components/          # Vue components
│   ├── FolderTreeItem.vue      # Individual folder display
│   ├── FileItem.vue            # Individual file display
│   ├── FolderContents.vue      # Combined folder/file view
│   ├── SearchBar.vue           # Search functionality
│   ├── Toolbar.vue             # Action buttons
│   ├── Modal.vue               # Generic modal component
│   ├── NewFolderForm.vue       # Folder creation form
│   ├── NewFileForm.vue         # File creation form
│   └── DeleteConfirmationModal.vue # Deletion confirmation
├── services/           # API services
│   └── api.js         # Folder and file API calls
├── App.vue            # Main application component
├── main.js            # Application entry point
└── style.css          # Global styles
```

### Backend Integration
The application integrates with a Clean Architecture backend providing:
- **Folder Management**: CRUD operations for folders
- **File Management**: CRUD operations for files
- **Hierarchical Data**: Nested folder structures
- **Business Rules**: Validation and error handling

## 🎯 Usage

### Basic Navigation
1. **Select a Folder**: Click on any folder in the left panel to view its contents
2. **Navigate Subfolders**: Click on subfolders in the right panel to drill down
3. **Search**: Use the search bar to find folders and files across the entire structure

### Creating Items
1. **New Folder**: Click the ➕ button in the toolbar
2. **New File**: Click the 📄 button in the toolbar
3. **Auto-Parent**: The currently selected folder is automatically set as the parent

### Managing Items
1. **Delete**: Hover over any item and click the 🗑️ button
2. **Confirmation**: Confirm deletion in the modal dialog
3. **Expand/Collapse**: Use ▶️/▼ icons to expand or collapse folders

## 🎨 File Type Support

The application automatically recognizes and displays appropriate icons for:

- **Documents**: 📄 PDF, 📝 Word, 📄 Text files
- **Images**: 🖼️ JPG, PNG, GIF, SVG
- **Videos**: 🎥 MP4, AVI, MOV, MKV
- **Audio**: 🎵 MP3, WAV, FLAC, AAC
- **Archives**: 📦 ZIP, RAR, 7Z, TAR
- **Code**: 📜 JavaScript, 🌐 HTML, 🎨 CSS, 🐍 Python, ☕ Java, ⚙️ C/C++
- **Data**: 📊 Excel, CSV, 🗄️ Database files

## 🔧 Development

### Available Scripts
```bash
# Development
bun run dev          # Start development server
bun run build        # Build for production
bun run preview      # Preview production build

# Linting (if configured)
bun run lint         # Run ESLint
bun run lint:fix     # Fix linting issues
```

### Technology Stack
- **Frontend**: Vue 3 with Composition API
- **Build Tool**: Vite
- **Package Manager**: Bun (recommended) or npm
- **Styling**: CSS with modern features (backdrop-filter, gradients)
- **HTTP Client**: Axios for API communication

## 🌟 Key Features in Detail

### Unified Folder/File View
- Folders and files displayed together in a single list
- Natural ordering (folders first, then files)
- Consistent styling and interaction patterns
- Seamless search across both types

### Elegant Styling
- Soft color palette with gradient backgrounds
- Backdrop blur effects for modern glass-morphism
- Smooth animations and transitions
- Responsive design that works on various screen sizes

### Advanced Search
- Real-time search with highlighting
- Searches across folder names and file names
- Maintains folder hierarchy in search results
- Clear visual feedback for search matches

### Safe Operations
- Confirmation dialogs for destructive actions
- Loading states during operations
- Comprehensive error handling and display
- Graceful fallbacks for failed operations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with Vue 3 and modern web technologies
- Inspired by Windows Explorer and modern file managers
- Clean Architecture principles for maintainable code
- Elegant UI/UX design for optimal user experience

---

**Happy File Exploring! 🗂️✨**
