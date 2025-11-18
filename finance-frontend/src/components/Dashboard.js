import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  Box,
  Paper,
  CircularProgress
} from '@mui/material';
import { 
  AccountBalance, 
  TrendingUp, 
  TrendingDown,
  AccountBalanceWallet 
} from '@mui/icons-material';
import Navbar from './Navbar';

function Dashboard({ onLogout, onPageChange, currentPage }) {
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Загружаем счета
      const accountsResponse = await fetch('https://localhost:7121/api/Accounts', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      // Загружаем транзакции
      const transactionsResponse = await fetch('https://localhost:7121/api/Transactions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (accountsResponse.ok && transactionsResponse.ok) {
        const accountsData = await accountsResponse.json();
        const transactionsData = await transactionsResponse.json();
        
        setAccounts(accountsData);
        setTransactions(transactionsData);
      } else {
        setError('Ошибка загрузки данных');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
      console.error('Ошибка загрузки данных:', err);
    } finally {
      setLoading(false);
    }
  };

  // Рассчитываем статистику из реальных данных
  const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
  const income = transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
  const expense = Math.abs(transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + t.amount, 0));
  
  // Последние 3 транзакции
  const recentTransactions = transactions
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3);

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
        <Typography variant="h4" gutterBottom sx={{ color: 'white', mb: 4 }}>
          📊 Финансовый дашборд
        </Typography>

        {error && (
          <Typography color="error" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}

        <Grid container spacing={3}>
          {/* Карточка общего баланса */}
          <Grid item xs={12} md={3}>
            <Card sx={{ backgroundColor: '#1e1e1e' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <AccountBalance sx={{ color: '#4fc3f7', mr: 1 }} />
                  <Typography variant="h6" sx={{ color: 'white' }}>
                    Общий баланс
                  </Typography>
                </Box>
                <Typography variant="h4" sx={{ color: '#7e57c2' }}>
                  {totalBalance} ₽
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Карточка доходов */}
          <Grid item xs={12} md={3}>
            <Card sx={{ backgroundColor: '#1e1e1e' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <TrendingUp sx={{ color: '#4fc3f7', mr: 1 }} />
                  <Typography variant="h6" sx={{ color: 'white' }}>
                    Доходы
                  </Typography>
                </Box>
                <Typography variant="h5" sx={{ color: '#4caf50' }}>
                  +{income} ₽
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Карточка расходов */}
          <Grid item xs={12} md={3}>
            <Card sx={{ backgroundColor: '#1e1e1e' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <TrendingDown sx={{ color: '#4fc3f7', mr: 1 }} />
                  <Typography variant="h6" sx={{ color: 'white' }}>
                    Расходы
                  </Typography>
                </Box>
                <Typography variant="h5" sx={{ color: '#f44336' }}>
                  -{expense} ₽
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Карточка счетов */}
          <Grid item xs={12} md={3}>
            <Card sx={{ backgroundColor: '#1e1e1e' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <AccountBalanceWallet sx={{ color: '#4fc3f7', mr: 1 }} />
                  <Typography variant="h6" sx={{ color: 'white' }}>
                    Счета
                  </Typography>
                </Box>
                <Typography variant="h6" sx={{ color: '#7e57c2' }}>
                  {accounts.length} активных
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Последние транзакции */}
          <Grid item xs={12}>
            <Paper sx={{ p: 2, backgroundColor: '#1e1e1e' }}>
              <Typography variant="h6" gutterBottom sx={{ color: 'white' }}>
                Последние транзакции
              </Typography>
              <Box sx={{ color: 'white' }}>
                {recentTransactions.length > 0 ? (
                  recentTransactions.map((transaction, index) => (
                    <Box 
                      key={transaction.transactionId}
                      sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        py: 1, 
                        borderBottom: index < recentTransactions.length - 1 ? '1px solid #333' : 'none' 
                      }}
                    >
                      <Typography>{transaction.description || 'Без описания'}</Typography>
                      <Typography sx={{ color: transaction.amount > 0 ? '#4caf50' : '#f44336' }}>
                        {transaction.amount > 0 ? '+' : ''}{transaction.amount} ₽
                      </Typography>
                    </Box>
                  ))
                ) : (
                  <Typography sx={{ py: 2, textAlign: 'center', color: '#888' }}>
                    Нет транзакций
                  </Typography>
                )}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}

export default Dashboard;