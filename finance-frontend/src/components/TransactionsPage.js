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
  CircularProgress,
  Alert,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Snackbar,
  IconButton
} from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import Navbar from './Navbar';

function TransactionsPage({ onLogout, onPageChange, currentPage }) {
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, transaction: null });
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [newTransaction, setNewTransaction] = useState({
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    description: '',
    categoryId: '',
    accountId: ''
  });

  // Загрузка данных из API
  const loadData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const [transactionsRes, accountsRes, categoriesRes] = await Promise.all([
        fetch('https://localhost:7121/api/Transactions', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('https://localhost:7121/api/Accounts', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('https://localhost:7121/api/Categories', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (transactionsRes.ok && accountsRes.ok && categoriesRes.ok) {
        const transactionsData = await transactionsRes.json();
        const accountsData = await accountsRes.json();
        const categoriesData = await categoriesRes.json();
        
        setTransactions(transactionsData);
        setAccounts(accountsData);
        setCategories(categoriesData);
      } else {
        setError('Ошибка загрузки данных');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
    } finally {
      setLoading(false);
    }
  };

  // Функция обновления баланса счета
  const updateAccountBalance = async (accountId, amount) => {
    try {
      const token = localStorage.getItem('token');
      
      // Получаем текущий счет
      const accountResponse = await fetch(`https://localhost:7121/api/Accounts/${accountId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (accountResponse.ok) {
        const account = await accountResponse.json();
        
        // Обновляем баланс
        const updatedAccount = {
          ...account,
          balance: account.balance + amount
        };
        
        // Отправляем обновленный счет
        await fetch(`https://localhost:7121/api/Accounts/${accountId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(updatedAccount)
        });
      }
    } catch (err) {
      console.error('Ошибка обновления баланса:', err);
    }
  };

  // Создание новой транзакции
  const handleCreateTransaction = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('https://localhost:7121/api/Transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newTransaction)
      });

      if (response.ok) {
        // Обновляем баланс счета
        await updateAccountBalance(newTransaction.accountId, newTransaction.amount);
        
        setOpenDialog(false);
        setNewTransaction({
          amount: 0,
          date: new Date().toISOString().split('T')[0],
          description: '',
          categoryId: '',
          accountId: ''
        });
        setSnackbar({ open: true, message: 'Транзакция создана!' });
        loadData();
      } else {
        setError('Ошибка создания транзакции');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
    }
  };

  // Удаление транзакции
  const handleDeleteTransaction = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`https://localhost:7121/api/Transactions/${deleteDialog.transaction.transactionId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        // При удалении транзакции возвращаем сумму обратно на счет
        await updateAccountBalance(deleteDialog.transaction.accountId, -deleteDialog.transaction.amount);
        
        setDeleteDialog({ open: false, transaction: null });
        setSnackbar({ open: true, message: 'Транзакция удалена!' });
        loadData();
      } else {
        setError('Ошибка удаления транзакции');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Рассчитываем статистику
  const totalTransactions = transactions.length;
  const income = transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
  const expense = Math.abs(transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + t.amount, 0));

  if (loading) {
    return (
      <>
        <Navbar onLogout={onLogout} onPageChange={onPageChange} currentPage={currentPage} />
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress sx={{ color: '#7e57c2' }} />
        </Container>
      </>
    );
  }

  return (
    <>
      <Navbar onLogout={onLogout} onPageChange={onPageChange} currentPage={currentPage} />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" sx={{ color: 'white' }}>
            💸 Управление транзакциями
          </Typography>
          <Button 
            variant="contained" 
            startIcon={<Add />}
            onClick={() => setOpenDialog(true)}
            sx={{ backgroundColor: '#7e57c2' }}
          >
            Добавить транзакцию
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
                  <TableCell sx={{ color: '#4fc3f7' }}>Дата</TableCell>
                  <TableCell sx={{ color: '#4fc3f7' }}>Описание</TableCell>
                  <TableCell sx={{ color: '#4fc3f7' }}>Сумма</TableCell>
                  <TableCell sx={{ color: '#4fc3f7' }}>Тип</TableCell>
                  <TableCell sx={{ color: '#4fc3f7' }}>Действия</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.length > 0 ? (
                  transactions.map((transaction) => (
                    <TableRow key={transaction.transactionId}>
                      <TableCell sx={{ color: 'white' }}>
                        {new Date(transaction.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell sx={{ color: 'white' }}>
                        {transaction.description || 'Без описания'}
                      </TableCell>
                      <TableCell sx={{ color: transaction.amount > 0 ? '#4caf50' : '#f44336' }}>
                        {transaction.amount > 0 ? '+' : ''}{transaction.amount} ₽
                      </TableCell>
                      <TableCell sx={{ color: 'white' }}>
                        {transaction.amount > 0 ? 'Доход' : 'Расход'}
                      </TableCell>
                      <TableCell>
                        <IconButton 
                          onClick={() => setDeleteDialog({ open: true, transaction })}
                          sx={{ color: '#f44336' }}
                        >
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ color: '#888', py: 3 }}>
                      Нет транзакций. Добавьте первую!
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        <Box sx={{ mt: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Typography variant="body1" sx={{ color: '#4fc3f7' }}>
            Всего транзакций: {totalTransactions}
          </Typography>
          <Typography variant="body1" sx={{ color: '#4caf50' }}>
            Доходы: +{income} ₽
          </Typography>
          <Typography variant="body1" sx={{ color: '#f44336' }}>
            Расходы: -{expense} ₽
          </Typography>
        </Box>

        {/* Диалог создания транзакции */}
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Добавить транзакцию</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Сумма"
              type="number"
              fullWidth
              value={newTransaction.amount}
              onChange={(e) => setNewTransaction({...newTransaction, amount: parseFloat(e.target.value) || 0})}
            />
            <TextField
              margin="dense"
              label="Дата"
              type="date"
              fullWidth
              value={newTransaction.date}
              onChange={(e) => setNewTransaction({...newTransaction, date: e.target.value})}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              margin="dense"
              label="Описание"
              fullWidth
              value={newTransaction.description}
              onChange={(e) => setNewTransaction({...newTransaction, description: e.target.value})}
            />
            <TextField
              margin="dense"
              label="Категория"
              select
              fullWidth
              value={newTransaction.categoryId}
              onChange={(e) => setNewTransaction({...newTransaction, categoryId: parseInt(e.target.value)})}
            >
              {categories.map((category) => (
                <MenuItem key={category.categoryId} value={category.categoryId}>
                  {category.name} ({category.type === 0 ? 'Доход' : 'Расход'})
                </MenuItem>
              ))}
            </TextField>
            <TextField
              margin="dense"
              label="Счет"
              select
              fullWidth
              value={newTransaction.accountId}
              onChange={(e) => setNewTransaction({...newTransaction, accountId: parseInt(e.target.value)})}
            >
              {accounts.map((account) => (
                <MenuItem key={account.accountId} value={account.accountId}>
                  {account.name} ({account.balance} ₽)
                </MenuItem>
              ))}
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Отмена</Button>
            <Button onClick={handleCreateTransaction}>Создать</Button>
          </DialogActions>
        </Dialog>

        {/* Диалог подтверждения удаления */}
        <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, transaction: null })}>
          <DialogTitle>Подтверждение удаления</DialogTitle>
          <DialogContent>
            <Typography>
              Вы уверены, что хотите удалить транзакцию "{deleteDialog.transaction?.description}" на сумму {deleteDialog.transaction?.amount} ₽?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialog({ open: false, transaction: null })}>Отмена</Button>
            <Button onClick={handleDeleteTransaction} sx={{ color: '#f44336' }}>Удалить</Button>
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

export default TransactionsPage;