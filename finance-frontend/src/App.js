import React, { useState } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import TransactionsPage from './components/TransactionsPage';
import AccountsPage from './components/AccountsPage';
import CategoriesPage from './components/CategoriesPage';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#7e57c2' },
    secondary: { main: '#4fc3f7' },
    background: { default: '#121212', paper: '#1e1e1e' },
  },
});

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setCurrentPage('dashboard');
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {!isLoggedIn ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <>
          {currentPage === 'dashboard' && (
            <Dashboard onLogout={handleLogout} onPageChange={handlePageChange} currentPage={currentPage} />
          )}
          {currentPage === 'transactions' && (
            <TransactionsPage onLogout={handleLogout} onPageChange={handlePageChange} currentPage={currentPage} />
          )}
          {currentPage === 'accounts' && (
            <AccountsPage onLogout={handleLogout} onPageChange={handlePageChange} currentPage={currentPage} />
          )}
          {currentPage === 'categories' && (
            <CategoriesPage onLogout={handleLogout} onPageChange={handlePageChange} currentPage={currentPage} />
          )}
        </>
      )}
    </ThemeProvider>
  );
}

export default App;