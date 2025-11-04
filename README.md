# Dynamic Data Table Manager

A comprehensive data table management application built with Next.js 14, Redux Toolkit, and Material UI (MUI).

## Features

### Core Features

✅ **Table View**
- Display table with default columns: Name, Email, Age, Role
- Column header sorting (ASC/DESC toggle)
- Global search across all fields
- Client-side pagination (configurable rows per page)

✅ **Dynamic Columns**
- Manage Columns modal with add/show/hide functionality
- Add new custom columns (Department, Location, etc.)
- Show/hide existing columns using checkboxes
- Column visibility persists in localStorage via Redux Persist

✅ **Import & Export**
- Import CSV files with automatic parsing
- Error handling for invalid CSV formats
- Export current table view to CSV (only visible columns)

### Bonus Features

✅ **Inline Row Editing**
- Double-click cells to edit inline
- Input validation (age must be number, email format validation)
- "Save All" and "Cancel All" buttons for batch operations

✅ **Row Actions**
- Edit row (triggers inline editing)
- Delete row with confirmation dialog

✅ **Theme Toggle**
- Light/Dark mode toggle using MUI theming
- Theme preference persists

✅ **Column Reordering**
- Drag-and-drop column reordering
- Visual feedback during drag

✅ **Responsive Design**
- Fully responsive layout
- Mobile-friendly interface
- Horizontal scrolling for tables on small screens

## Tech Stack

- **React 18** / **Next.js 14** (App Router)
- **Redux Toolkit** for state management
- **Redux Persist** for localStorage persistence
- **Material UI (v5+)** for UI components
- **TypeScript** for type safety
- **React Hook Form** (ready for future form enhancements)
- **PapaParse** for CSV parsing
- **FileSaver.js** for CSV export
- **react-beautiful-dnd** for drag-and-drop

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:

```bash
npm install
# or
yarn install
```

2. Run the development server:

```bash
npm run dev
# or
yarn dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

## Usage

### Managing Columns

1. Click the "Manage Columns" button
2. Add new columns by entering a name and selecting a type (Text, Number, Email)
3. Toggle column visibility using checkboxes
4. Drag columns to reorder them
5. Changes are automatically saved to localStorage

### Importing Data

1. Click "Import CSV"
2. Select a CSV file from your computer
3. The file will be parsed and data added to the table
4. CSV headers should match column labels or IDs

### Exporting Data

1. Click "Export CSV"
2. A CSV file will be downloaded with all visible columns
3. Only columns currently visible in the table are exported

### Editing Data

1. Double-click any editable cell to start editing
2. Or click the Edit icon in the Actions column
3. Make changes and click Save, or Cancel to discard
4. Use "Save All" / "Cancel All" when editing multiple rows

### Sorting & Searching

1. Click column headers to sort (click again to reverse)
2. Use the search box to filter rows across all fields
3. Pagination controls at the bottom allow navigation

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout with Redux & Theme providers
│   └── page.tsx            # Main page component
├── components/
│   ├── DataTable.tsx       # Main table component
│   ├── ManageColumnsModal.tsx  # Column management modal
│   └── Header.tsx          # App header with theme toggle
├── lib/
│   ├── store.ts            # Redux store configuration
│   ├── hooks.ts            # Typed Redux hooks
│   ├── types.ts            # TypeScript type definitions
│   └── slices/
│       ├── tableSlice.ts   # Table state management
│       └── themeSlice.ts   # Theme state management
└── package.json
```

## License

This project is created for interview/assessment purposes.

