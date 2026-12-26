import { createTheme } from '@mui/material/styles';

// Blue-on-white palette and rounded cards, following the TaskPlanet social feed.
const theme = createTheme({
  palette: {
    primary: { main: '#1a73e8' },
    background: { default: '#ffffff' },
    text: { primary: '#1c1e21', secondary: '#6b7280' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Lato", "Helvetica Neue", Arial, sans-serif',
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
});

export default theme;
