import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Typography, 
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  IconButton,
  Snackbar
} from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import Navbar from './Navbar';

function CategoriesPage({ onLogout, onPageChange, currentPage }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, category: null });
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [newCategory, setNewCategory] = useState({ name: '', type: 'Income' }); // Строки!

  // Загрузка категорий из API
  const loadCategories = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('https://localhost:7121/api/Categories', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      } else {
        setError('Ошибка загрузки категорий');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
    } finally {
      setLoading(false);
    }
  };

  // Создание новой категории
  const handleCreateCategory = async () => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch('https://localhost:7121/api/Categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newCategory) // Отправляем как есть
      });

      if (response.ok) {
           const createdCategory = await response.json();
        setOpenDialog(false);
        setNewCategory({ name: '', type: 'Income' });
        setSnackbar({ open: true, message: 'Категория создана!' });
        loadCategories();
      } else {
        setError('Ошибка создания категории');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
    }
  };

  // Удаление категории
  const handleDeleteCategory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`https://localhost:7121/api/Categories/${deleteDialog.category.categoryId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setDeleteDialog({ open: false, category: null });
        setSnackbar({ open: true, message: 'Категория удалена!' });
        loadCategories();
      } else {
        const errorText = await response.text();
        setError(errorText || 'Ошибка удаления категории');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  return (
    <>
      <Navbar onLogout={onLogout} onPageChange={onPageChange} currentPage={currentPage} />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" sx={{ color: 'white' }}>
            🏷️ Управление категориями
          </Typography>
          <Button 
            variant="contained" 
            startIcon={<Add />}
            onClick={() => setOpenDialog(true)}
            sx={{ backgroundColor: '#7e57c2' }}
          >
            Добавить категорию
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Paper sx={{ p: 2, backgroundColor: '#1e1e1e' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ color: '#4fc3f7' }}>Название</TableCell>
                  <TableCell sx={{ color: '#4fc3f7' }}>Тип</TableCell>
                  <TableCell sx={{ color: '#4fc3f7' }}>ID</TableCell>
                  <TableCell sx={{ color: '#4fc3f7' }}>Действия</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
  {categories.map((category) => {
    return (
      <TableRow key={category.categoryId}>
        <TableCell sx={{ color: 'white' }}>{category.name}</TableCell>
        <TableCell sx={{ color: category.type === 'Income' ? '#4caf50' : '#f44336' }}>
            {category.type === 'Income' ? 'Доход' : 'Расход'}
        </TableCell>
        <TableCell sx={{ color: 'white' }}>{category.categoryId}</TableCell>
        <TableCell>
          <IconButton 
            onClick={() => setDeleteDialog({ open: true, category })}
            sx={{ color: '#f44336' }}
          >
            <Delete />
          </IconButton>
        </TableCell>
      </TableRow>
    );
  })}
  {categories.length === 0 && (
    <TableRow>
      <TableCell colSpan={4} align="center" sx={{ color: '#888', py: 3 }}>
        Нет категорий. Создайте первую!
      </TableCell>
    </TableRow>
  )}
</TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Диалог создания категории */}
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
          <DialogTitle>Создать новую категорию</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Название категории"
              fullWidth
              value={newCategory.name}
              onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
            />
            <TextField
              margin="dense"
              label="Тип"
              select
              fullWidth
              value={newCategory.type}
              onChange={(e) => setNewCategory({...newCategory, type: e.target.value})}
            >
              <MenuItem value="Income">Доход</MenuItem>
              <MenuItem value="Expense">Расход</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Отмена</Button>
            <Button onClick={handleCreateCategory}>Создать</Button>
          </DialogActions>
        </Dialog>

        {/* Диалог подтверждения удаления категории */}
        <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, category: null })}>
          <DialogTitle>Подтверждение удаления</DialogTitle>
          <DialogContent>
            <Typography>
              Вы уверены, что хотите удалить категорию "{deleteDialog.category?.name}"?
            </Typography>
            <Typography variant="body2" sx={{ color: '#ff9800', mt: 1 }}>
              ⚠️ Внимание: если с этой категорией связаны транзакции, удаление может вызвать ошибки!
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialog({ open: false, category: null })}>Отмена</Button>
            <Button onClick={handleDeleteCategory} sx={{ color: '#f44336' }}>Удалить</Button>
          </DialogActions>
        </Dialog>

        {/* Уведомление об успехе */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          message={snackbar.message}
        />
      </Container>
    </>
  );
}

export default CategoriesPage;