import { createTheme } from '@mui/material/styles';

export const dataFont = '"IBM Plex Mono", "SFMono-Regular", Consolas, monospace';

// Original dark trucking-dashboard palette — kept as a static export so
// TripResult/RouteMap/DailyLogSheet (which draw raw SVG and reference hex
// values directly) don't need to be refactored just to add a light mode.
export const colors = {
  asphalt: '#14171C',
  panel: '#1D2229',
  panelRaised: '#252B34',
  hairline: '#31383F',
  amber: '#F5A623',
  amberDim: '#8A6420',
  steel: '#5B7A94',
  offwhite: '#E8E9EA',
  muted: '#8B929B',
  danger: '#E5484D',
  success: '#3FB27F',
  info: '#5B9EE0',
};

const lightPalette = {
  asphalt: '#F3F4F6',
  panel: '#FFFFFF',
  panelRaised: '#F8F9FA',
  hairline: '#E1E4E8',
  amber: '#C97C0A',
  amberDim: '#F0D9B0',
  steel: '#43607A',
  offwhite: '#181C22',
  muted: '#5F6772',
  danger: '#D3383D',
  success: '#2F9968',
  info: '#3167B0',
};

export function getPalette(mode) {
  return mode === 'light' ? lightPalette : colors;
}

export function createAppTheme(mode = 'dark') {
  const palette = getPalette(mode);

  return createTheme({
    palette: {
      mode,
      background: {
        default: palette.asphalt,
        paper: palette.panel,
      },
      primary: {
        main: palette.amber,
        contrastText: mode === 'light' ? '#FFFFFF' : '#14171C',
      },
      secondary: { main: palette.steel },
      text: {
        primary: palette.offwhite,
        secondary: palette.muted,
      },
      divider: palette.hairline,
      error: { main: palette.danger },
      success: { main: palette.success },
      info: { main: palette.info },
    },
    shape: { borderRadius: 6 },
    typography: {
      fontFamily: '"Inter", "Helvetica Neue", Arial, sans-serif',
      h1: { fontFamily: '"Inter", sans-serif', fontWeight: 700, letterSpacing: '-0.02em' },
      h2: { fontFamily: '"Inter", sans-serif', fontWeight: 700, letterSpacing: '-0.02em' },
      h3: { fontFamily: '"Inter", sans-serif', fontWeight: 700, letterSpacing: '-0.01em' },
      h4: { fontFamily: '"Inter", sans-serif', fontWeight: 600 },
      h5: { fontFamily: '"Inter", sans-serif', fontWeight: 600 },
      h6: {
        fontFamily: '"Inter", sans-serif',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        fontSize: '0.8rem',
        color: palette.muted,
      },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundImage:
              mode === 'dark'
                ? 'radial-gradient(circle at 20% -10%, rgba(245,166,35,0.06), transparent 40%)'
                : 'none',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: `1px solid ${palette.hairline}`,
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          containedPrimary: {
            boxShadow: 'none',
            '&:hover': {
              boxShadow: 'none',
              backgroundColor: mode === 'light' ? '#B36F09' : '#FFB84D',
            },
          },
        },
      },
      MuiTextField: {
        defaultProps: { variant: 'outlined' },
      },
    },
  });
}

export default createAppTheme;
