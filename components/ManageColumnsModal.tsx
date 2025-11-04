'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Checkbox,
  FormControlLabel,
  TextField,
  Box,
  Typography,
  Divider,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  DragIndicator,
  Delete as DeleteIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import {
  setColumnVisibility,
  setColumnOrder,
  addColumn,
} from '@/lib/slices/tableSlice';
import type { Column } from '@/lib/types';

interface ManageColumnsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ManageColumnsModal({ open, onClose }: ManageColumnsModalProps) {
  const dispatch = useAppDispatch();
  const { columns, columnVisibility, columnOrder } = useAppSelector(
    (state) => state.table
  );

  const [newColumnLabel, setNewColumnLabel] = useState('');
  const [newColumnType, setNewColumnType] = useState<'text' | 'number' | 'email'>('text');

  const handleToggleVisibility = (columnId: string) => {
    dispatch(
      setColumnVisibility({
        columnId,
        visible: !columnVisibility[columnId],
      })
    );
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const newOrder = Array.from(columnOrder);
    const [removed] = newOrder.splice(result.source.index, 1);
    newOrder.splice(result.destination.index, 0, removed);

    dispatch(setColumnOrder(newOrder));
  };

  const handleAddColumn = () => {
    if (!newColumnLabel.trim()) return;

    const columnId = newColumnLabel.toLowerCase().replace(/\s+/g, '-');
    
    // Check if column already exists
    if (columns.some((col) => col.id === columnId)) {
      alert('Column with this name already exists!');
      return;
    }

    const newColumn: Column = {
      id: columnId,
      label: newColumnLabel.trim(),
      type: newColumnType,
      editable: true,
    };

    dispatch(addColumn(newColumn));
    setNewColumnLabel('');
    setNewColumnType('text');
  };

  const orderedColumns = columnOrder
    .map((id) => columns.find((col) => col.id === id))
    .filter((col): col is Column => col !== undefined);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Manage Columns</DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Add New Column
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              label="Column Name"
              value={newColumnLabel}
              onChange={(e) => setNewColumnLabel(e.target.value)}
              size="small"
              sx={{ flexGrow: 1 }}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleAddColumn();
                }
              }}
            />
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Type</InputLabel>
              <Select
                value={newColumnType}
                onChange={(e) => setNewColumnType(e.target.value as any)}
                label="Type"
              >
                <MenuItem value="text">Text</MenuItem>
                <MenuItem value="number">Number</MenuItem>
                <MenuItem value="email">Email</MenuItem>
              </Select>
            </FormControl>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAddColumn}
            >
              Add
            </Button>
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Typography variant="h6" gutterBottom>
          Column Visibility & Order
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Drag to reorder columns. Check/uncheck to show/hide.
        </Typography>

        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="columns">
            {(provided) => (
              <Box {...provided.droppableProps} ref={provided.innerRef}>
                {orderedColumns.map((column, index) => (
                  <Draggable
                    key={column.id}
                    draggableId={column.id}
                    index={index}
                  >
                    {(provided, snapshot) => (
                      <Box
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          p: 1,
                          mb: 1,
                          bgcolor: snapshot.isDragging
                            ? 'action.selected'
                            : 'transparent',
                          borderRadius: 1,
                          border: '1px solid',
                          borderColor: 'divider',
                        }}
                      >
                        <Box
                          {...provided.dragHandleProps}
                          sx={{ cursor: 'grab', display: 'flex', alignItems: 'center' }}
                        >
                          <DragIndicator color="action" />
                        </Box>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={columnVisibility[column.id] ?? false}
                              onChange={() => handleToggleVisibility(column.id)}
                            />
                          }
                          label={
                            <Box>
                              <Typography variant="body1">{column.label}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {column.type}
                              </Typography>
                            </Box>
                          }
                          sx={{ flexGrow: 1 }}
                        />
                      </Box>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </Box>
            )}
          </Droppable>
        </DragDropContext>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
