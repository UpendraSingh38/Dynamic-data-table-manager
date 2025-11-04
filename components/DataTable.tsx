'use client';

import { useState, useMemo } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Button,
  IconButton,
  Tooltip,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Checkbox,
  FormControlLabel,
  Typography,
  Alert,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Settings as SettingsIcon,
  FileUpload as FileUploadIcon,
  FileDownload as FileDownloadIcon,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import {
  setData,
  setSortConfig,
  setSearchTerm,
  setCurrentPage,
  setRowsPerPage,
  deleteRow,
  startEditingRow,
  updateEditingRow,
  saveEditingRow,
  cancelEditingRow,
  saveAllEditingRows,
  cancelAllEditingRows,
} from '@/lib/slices/tableSlice';
import type { TableRow as TableRowType, SortConfig } from '@/lib/types';
import ManageColumnsModal from './ManageColumnsModal';
import { saveAs } from 'file-saver';
import Papa from 'papaparse';

export default function DataTable() {
  const dispatch = useAppDispatch();
  const {
    data,
    columns,
    columnVisibility,
    columnOrder,
    sortConfig,
    searchTerm,
    currentPage,
    rowsPerPage,
    editingRows,
  } = useAppSelector((state) => state.table);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<string | null>(null);
  const [columnsModalOpen, setColumnsModalOpen] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  // Filter and sort data
  const filteredAndSortedData = useMemo(() => {
    let filtered = data.filter((row) => {
      if (!searchTerm) return true;
      const search = searchTerm.toLowerCase();
      return Object.values(row).some((value) =>
        String(value).toLowerCase().includes(search)
      );
    });

    if (sortConfig) {
      filtered = [...filtered].sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        const comparison =
          aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
        return sortConfig.direction === 'asc' ? comparison : -comparison;
      });
    }

    return filtered;
  }, [data, searchTerm, sortConfig]);

  // Paginated data
  const paginatedData = useMemo(() => {
    const start = currentPage * rowsPerPage;
    return filteredAndSortedData.slice(start, start + rowsPerPage);
  }, [filteredAndSortedData, currentPage, rowsPerPage]);

  // Visible columns in order
  const visibleColumns = useMemo(() => {
    return columnOrder
      .map((id) => columns.find((col) => col.id === id))
      .filter((col) => col && columnVisibility[col.id]);
  }, [columns, columnOrder, columnVisibility]);

  const handleSort = (columnId: string) => {
    const newDirection: 'asc' | 'desc' =
      sortConfig?.key === columnId && sortConfig.direction === 'asc'
        ? 'desc'
        : 'asc';
    dispatch(setSortConfig({ key: columnId, direction: newDirection }));
  };

  const handleDelete = (id: string) => {
    setRowToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (rowToDelete) {
      dispatch(deleteRow(rowToDelete));
      setDeleteDialogOpen(false);
      setRowToDelete(null);
    }
  };

  const handleEdit = (row: TableRowType) => {
    dispatch(startEditingRow(row.id));
  };

  const handleSave = (id: string) => {
    dispatch(saveEditingRow(id));
  };

  const handleCancel = (id: string) => {
    dispatch(cancelEditingRow(id));
  };

  const handleSaveAll = () => {
    dispatch(saveAllEditingRows());
  };

  const handleCancelAll = () => {
    dispatch(cancelAllEditingRows());
  };

  const handleCellChange = (id: string, field: string, value: any) => {
    dispatch(updateEditingRow({ id, field, value }));
  };

  const handleExport = () => {
    const exportData = filteredAndSortedData.map((row) => {
      const exportRow: any = {};
      visibleColumns.forEach((col) => {
        if (col) {
          exportRow[col.label] = row[col.id] ?? '';
        }
      });
      return exportRow;
    });

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'table-export.csv');
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImportError(null);

    // First, try to detect the delimiter by reading a sample
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const firstLine = text.split('\n')[0];
      
      // Detect delimiter (comma, semicolon, or tab)
      let delimiter = ',';
      if (firstLine.includes(';') && firstLine.split(';').length > firstLine.split(',').length) {
        delimiter = ';';
      } else if (firstLine.includes('\t')) {
        delimiter = '\t';
      }

      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        delimiter: delimiter,
        newline: '\n',
        transformHeader: (header) => header.trim(),
        transform: (value) => value.trim(),
        complete: (results) => {
          // Filter out non-critical parsing errors
          const criticalErrors = results.errors.filter(
            (error) => {
              // FieldMismatch can be ignored if we still got data
              if (error.type === 'FieldMismatch' && results.data.length > 0) {
                return false;
              }
              return error.type !== 'Quotes' && error.type !== 'Delimiter';
            }
          );

          if (criticalErrors.length > 0 && results.data.length === 0) {
            setImportError('CSV parsing errors: ' + criticalErrors.map((e) => e.message).join(', ') + '. Please check your CSV format.');
            return;
          }

        // Filter out empty rows
        const validRows = results.data.filter((row: any) => {
          return row && Object.keys(row).length > 0 && Object.values(row).some((val: any) => val && val.toString().trim() !== '');
        });

        if (validRows.length === 0) {
          setImportError('No valid data found in CSV file. Please ensure your CSV has headers and data rows.');
          return;
        }

        // Map CSV data to table format
        const importedData = validRows.map((row: any, index: number) => {
          const mappedRow: any = { id: String(Date.now() + index) };
          columns.forEach((col) => {
            // Try to find matching column by label or id (case-insensitive, trimmed)
            const csvKey = Object.keys(row).find(
              (key) => {
                const normalizedKey = key.trim().toLowerCase();
                const normalizedLabel = col.label.trim().toLowerCase();
                const normalizedId = col.id.trim().toLowerCase();
                return normalizedKey === normalizedLabel || normalizedKey === normalizedId;
              }
            );
            if (csvKey) {
              const value = row[csvKey];
              mappedRow[col.id] = value != null ? String(value).trim() : '';
            } else {
              mappedRow[col.id] = '';
            }
          });
          return mappedRow;
        });

        // Append imported data to existing data
        dispatch(setData([...data, ...importedData]));
        setImportError(null); // Clear any previous errors
      },
        error: (error) => {
          setImportError('Failed to parse CSV: ' + error.message);
        },
      });
    };
    
    reader.readAsText(file);

    // Reset input
    event.target.value = '';
  };

  const hasEditingRows = Object.keys(editingRows).length > 0;

  return (
    <Box>
      {importError && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setImportError(null)}>
          {importError}
        </Alert>
      )}

      {/* Toolbar */}
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          mb: 2,
          flexWrap: 'wrap',
          alignItems: 'center',
          '& > *': { minWidth: { xs: '100%', sm: 'auto' } },
        }}
      >
        <TextField
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => dispatch(setSearchTerm(e.target.value))}
          size="small"
          sx={{ flexGrow: 1, minWidth: 200 }}
        />
        <Button
          variant="outlined"
          startIcon={<SettingsIcon />}
          onClick={() => setColumnsModalOpen(true)}
        >
          Manage Columns
        </Button>
        <Button
          variant="outlined"
          startIcon={<FileUploadIcon />}
          component="label"
        >
          Import CSV
          <input type="file" accept=".csv" hidden onChange={handleImport} />
        </Button>
        <Button variant="outlined" startIcon={<FileDownloadIcon />} onClick={handleExport}>
          Export CSV
        </Button>
        {hasEditingRows && (
          <>
            <Button
              variant="contained"
              color="primary"
              startIcon={<SaveIcon />}
              onClick={handleSaveAll}
            >
              Save All
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<CancelIcon />}
              onClick={handleCancelAll}
            >
              Cancel All
            </Button>
          </>
        )}
      </Box>

      {/* Table */}
      <TableContainer component={Paper} sx={{ maxHeight: '70vh', overflowX: 'auto' }}>
        <Table stickyHeader size="small" sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow>
              {visibleColumns.map((col) => {
                if (!col) return null;
                return (
                  <TableCell key={col.id}>
                    <TableSortLabel
                      active={sortConfig?.key === col.id}
                      direction={sortConfig?.key === col.id ? sortConfig.direction : 'asc'}
                      onClick={() => handleSort(col.id)}
                    >
                      {col.label}
                    </TableSortLabel>
                  </TableCell>
                );
              })}
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={visibleColumns.length + 1} align="center">
                  No data available
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((row) => {
                const isEditing = row.id in editingRows;
                const editedRow = isEditing ? editingRows[row.id] : row;

                return (
                  <TableRow key={row.id} hover>
                    {visibleColumns.map((col) => {
                      if (!col) return null;
                      const value = editedRow[col.id] ?? '';

                      return (
                        <TableCell
                          key={col.id}
                          onDoubleClick={() => col.editable && handleEdit(row)}
                          sx={{ cursor: col.editable ? 'pointer' : 'default' }}
                        >
                          {isEditing && col.editable ? (
                            <TextField
                              value={value}
                              onChange={(e) => {
                                let processedValue: any = e.target.value;
                                if (col.type === 'number') {
                                  processedValue = Number(processedValue) || 0;
                                }
                                handleCellChange(row.id, col.id, processedValue);
                              }}
                              type={col.type === 'number' ? 'number' : 'text'}
                              size="small"
                              fullWidth
                              onBlur={(e) => {
                                // Validate email
                                if (col.type === 'email' && e.target.value) {
                                  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                                  if (!emailRegex.test(e.target.value)) {
                                    setImportError('Invalid email format');
                                  }
                                }
                              }}
                            />
                          ) : (
                            value
                          )}
                        </TableCell>
                      );
                    })}
                    <TableCell>
                      {isEditing ? (
                        <>
                          <Tooltip title="Save">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleSave(row.id)}
                            >
                              <SaveIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Cancel">
                            <IconButton
                              size="small"
                              color="secondary"
                              onClick={() => handleCancel(row.id)}
                            >
                              <CancelIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </>
                      ) : (
                        <>
                          <Tooltip title="Edit">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleEdit(row)}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDelete(row.id)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        component="div"
        count={filteredAndSortedData.length}
        page={currentPage}
        onPageChange={(_, newPage) => dispatch(setCurrentPage(newPage))}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) =>
          dispatch(setRowsPerPage(parseInt(e.target.value, 10)))
        }
        rowsPerPageOptions={[5, 10, 25, 50]}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this row?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Manage Columns Modal */}
      <ManageColumnsModal
        open={columnsModalOpen}
        onClose={() => setColumnsModalOpen(false)}
      />
    </Box>
  );
}
