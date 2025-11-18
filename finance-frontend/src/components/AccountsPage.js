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
  Alert
} from '@mui/material';
import { Add } from '@mui/icons-material';
import Navbar from './Navbar';

function AccountsPage({ onLogout, onPageChange, currentPage }) {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [newAccount, setNewAccount] = useState({ name: '', balance: 0 });

  // Загрузка счетов из API
  const loadAccounts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('https://localhost:7121/api/Accounts', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAccounts(data);
      } else {
        setError('Ошибка загрузки счетов');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
    } finally {
      setLoading(false);
    }
  };

  // Создание нового счета
  const handleCreateAccount = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('https://localhost:7121/api/Accounts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newAccount)
      });

      if (response.ok) {
        setOpenDialog(false);
        setNewAccount({ name: '', balance: 0 });
        loadAccounts(); // Перезагружаем список
      } else {
        setError('Ошибка создания счета');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);

  return (
    <>
      <Navbar onLogout={onLogout} onPageChange={onPageChange} currentPage={currentPage} />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" sx={{ color: 'white' }}>
            👛 Управление счетами
          </Typography>
          <Button 
            variant="contained" 
            startIcon={<Add />}
            onClick={() => setOpenDialog(true)}
            sx={{ backgroundColor: '#7e57c2' }}
          >
            Добавить счет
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
                  <TableCell sx={{ color: '#4fc3f7' }}>Баланс</TableCell>
                  <TableCell sx={{ color: '#4fc3f7' }}>ID</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {accounts.map((account) => (
                  <TableRow key={account.accountId}>
                    <TableCell sx={{ color: 'white' }}>{account.name}</TableCell>
                    <TableCell sx={{ color: account.balance >= 0 ? '#4caf50' : '#f44336' }}>
                      {account.balance} ₽
                    </TableCell>
                    <TableCell sx={{ color: 'white' }}>{account.accountId}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" sx={{ color: '#7e57c2' }}>
            Общий баланс: {totalBalance} ₽
          </Typography>
          <Typography variant="body1" sx={{ color: '#4fc3f7' }}>
            Всего счетов: {accounts.length}
          </Typography>
        </Box>

        {/* Диалог создания счета */}
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
          <DialogTitle>Создать новый счет</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Название счета"
              fullWidth
              value={newAccount.name}
              onChange={(e) => setNewAccount({...newAccount, name: e.target.value})}
            />
            <TextField
              margin="dense"
              label="Начальный баланс"
              type="number"
              fullWidth
              value={newAccount.balance}
              onChange={(e) => setNewAccount({...newAccount, balance: parseFloat(e.target.value) || 0})}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Отмена</Button>
            <Button onClick={handleCreateAccount}>Создать</Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}

export default AccountsPage;