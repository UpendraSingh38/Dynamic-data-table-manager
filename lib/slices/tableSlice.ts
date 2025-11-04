import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Column, TableRow, SortConfig } from '../types';

interface TableState {
  data: TableRow[];
  columns: Column[];
  columnVisibility: Record<string, boolean>;
  columnOrder: string[];
  sortConfig: SortConfig | null;
  searchTerm: string;
  currentPage: number;
  rowsPerPage: number;
  editingRows: Record<string, Partial<TableRow>>;
}

const defaultColumns: Column[] = [
  { id: 'name', label: 'Name', type: 'text', editable: true },
  { id: 'email', label: 'Email', type: 'email', editable: true },
  { id: 'age', label: 'Age', type: 'number', editable: true },
  { id: 'role', label: 'Role', type: 'text', editable: true },
];

const initialState: TableState = {
  data: [
    { id: '1', name: 'Jackie', email: 'jackie@example.com', age: 28, role: 'Developer' },
    { id: '2', name: 'James', email: 'james@example.com', age: 32, role: 'Designer' },
    { id: '3', name: 'Ali khan', email: 'ali@example.com', age: 45, role: 'Manager' },
    { id: '4', name: 'Alia', email: 'alia@example.com', age: 29, role: 'Developer' },
    { id: '5', name: 'joe', email: 'joe@example.com', age: 35, role: 'Designer' },
  ],
  columns: defaultColumns,
  columnVisibility: {
    name: true,
    email: true,
    age: true,
    role: true,
  },
  columnOrder: ['name', 'email', 'age', 'role'],
  sortConfig: null,
  searchTerm: '',
  currentPage: 0,
  rowsPerPage: 10,
  editingRows: {},
};

const tableSlice = createSlice({
  name: 'table',
  initialState,
  reducers: {
    setData: (state, action: PayloadAction<TableRow[]>) => {
      state.data = action.payload;
    },
    addRow: (state, action: PayloadAction<TableRow>) => {
      state.data.push(action.payload);
    },
    updateRow: (state, action: PayloadAction<{ id: string; data: Partial<TableRow> }>) => {
      const index = state.data.findIndex((row) => row.id === action.payload.id);
      if (index !== -1) {
        state.data[index] = { ...state.data[index], ...action.payload.data };
      }
    },
    deleteRow: (state, action: PayloadAction<string>) => {
      state.data = state.data.filter((row) => row.id !== action.payload);
    },
    addColumn: (state, action: PayloadAction<Column>) => {
      state.columns.push(action.payload);
      state.columnVisibility[action.payload.id] = true;
      state.columnOrder.push(action.payload.id);
      // Initialize empty values for existing rows
      state.data.forEach((row) => {
        if (!(action.payload.id in row)) {
          row[action.payload.id] = '';
        }
      });
    },
    setColumnVisibility: (state, action: PayloadAction<{ columnId: string; visible: boolean }>) => {
      state.columnVisibility[action.payload.columnId] = action.payload.visible;
    },
    setColumnOrder: (state, action: PayloadAction<string[]>) => {
      state.columnOrder = action.payload;
    },
    setSortConfig: (state, action: PayloadAction<SortConfig | null>) => {
      state.sortConfig = action.payload;
    },
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
      state.currentPage = 0;
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setRowsPerPage: (state, action: PayloadAction<number>) => {
      state.rowsPerPage = action.payload;
      state.currentPage = 0;
    },
    startEditingRow: (state, action: PayloadAction<string>) => {
      const row = state.data.find((r) => r.id === action.payload);
      if (row) {
        state.editingRows[action.payload] = { ...row };
      }
    },
    updateEditingRow: (state, action: PayloadAction<{ id: string; field: string; value: any }>) => {
      if (state.editingRows[action.payload.id]) {
        state.editingRows[action.payload.id][action.payload.field] = action.payload.value;
      }
    },
    saveEditingRow: (state, action: PayloadAction<string>) => {
      const editedData = state.editingRows[action.payload];
      if (editedData) {
        const index = state.data.findIndex((row) => row.id === action.payload);
        if (index !== -1) {
          state.data[index] = { ...state.data[index], ...editedData };
        }
        delete state.editingRows[action.payload];
      }
    },
    cancelEditingRow: (state, action: PayloadAction<string>) => {
      delete state.editingRows[action.payload];
    },
    saveAllEditingRows: (state) => {
      Object.keys(state.editingRows).forEach((id) => {
        const editedData = state.editingRows[id];
        const index = state.data.findIndex((row) => row.id === id);
        if (index !== -1) {
          state.data[index] = { ...state.data[index], ...editedData };
        }
      });
      state.editingRows = {};
    },
    cancelAllEditingRows: (state) => {
      state.editingRows = {};
    },
  },
});

export const {
  setData,
  addRow,
  updateRow,
  deleteRow,
  addColumn,
  setColumnVisibility,
  setColumnOrder,
  setSortConfig,
  setSearchTerm,
  setCurrentPage,
  setRowsPerPage,
  startEditingRow,
  updateEditingRow,
  saveEditingRow,
  cancelEditingRow,
  saveAllEditingRows,
  cancelAllEditingRows,
} = tableSlice.actions;

export default tableSlice.reducer;
