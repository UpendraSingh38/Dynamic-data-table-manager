export interface TableRow {
  id: string;
  [key: string]: any;
}

export interface Column {
  id: string;
  label: string;
  type?: 'text' | 'number' | 'email';
  editable?: boolean;
}

export interface SortConfig {
  key: string;
  direction: 'asc' | 'desc';
}
