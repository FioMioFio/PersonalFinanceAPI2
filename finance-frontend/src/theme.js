import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#7e57c2', // Фиолетовый
      light: '#b085f5',
      dark: '#4d2c91',
    },
    secondary: {
      main: '#4fc3f7', // Голубой
      light: '#8bf6ff', 
      dark: '#0093c4',
    },
    background: {
      default: '#121212',
      paper: '#1e1e1e',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});