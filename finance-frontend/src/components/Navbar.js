import React from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button,
  Box
} from '@mui/material';
import { AccountBalanceWallet, ExitToApp } from '@mui/icons-material';

function Navbar({ onLogout, currentPage, onPageChange }) {
  return (
    <AppBar position="static" sx={{ backgroundColor: '#1e1e1e', borderBottom: '1px solid #7e57c2' }}>
      <Toolbar>
        <AccountBalanceWallet sx={{ mr: 2, color: '#4fc3f7' }} />
        <Typography variant="h6" component="div" sx={{ flexGrow: 1, color: 'white' }}>
          Finance App
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button 
            color="inherit" 
            sx={{ color: currentPage === 'dashboard' ? '#7e57c2' : '#4fc3f7' }}
            onClick={() => onPageChange('dashboard')}
          >
            Дашборд
          </Button>
          <Button 
            color="inherit" 
            sx={{ color: currentPage === 'transactions' ? '#7e57c2' : '#4fc3f7' }}
            onClick={() => onPageChange('transactions')}
          >
            Транзакции
          </Button>
          <Button 
            color="inherit" 
            sx={{ color: currentPage === 'accounts' ? '#7e57c2' : '#4fc3f7' }}
            onClick={() => onPageChange('accounts')}
          >
            Счета
          </Button>
          <Button 
            color="inherit" 
            sx={{ color: currentPage === 'categories' ? '#7e57c2' : '#4fc3f7' }}
            onClick={() => onPageChange('categories')}
          >
            Категории
          </Button>
          <Button 
            color="inherit" 
            sx={{ color: '#4fc3f7' }}
            startIcon={<ExitToApp />}
            onClick={onLogout}
          >
            Выйти
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;