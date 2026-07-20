import { useEffect, useState } from 'react';
import { Box, Stack, Typography, Switch, Divider } from '@mui/material';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import { useColorMode } from '../contexts/ColorModeContext';

export default function AppHeader() {
  const { mode, toggleColorMode } = useColorMode();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const offsetHours = -now.getTimezoneOffset() / 60;
  const utcLabel = `UTC${offsetHours >= 0 ? '+' : ''}${offsetHours}`;

  return (
    <Box
      component="header"
      sx={{
        borderBottom: '1px solid',
        borderColor: 'divider',
        px: { xs: 2, sm: 4 },
        py: 1.5,
        width: '100%', // Ensures the header container spans the full width
        boxSizing: 'border-box',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between" // Pushes the two sub-stacks to opposite ends
        sx={{ width: '100%' }}
      >
        {/* Left Side: Brand and Label */}
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <LocalShippingRoundedIcon sx={{ color: 'primary.main', fontSize: 26 }} />
          <Typography
            sx={{
              color: 'primary.main',
              fontWeight: 800,
              letterSpacing: '0.14em',
              fontSize: '0.95rem',
            }}
          >
            ELDLOGS
          </Typography>
          <Divider orientation="vertical" flexItem sx={{ borderColor: 'divider', my: 0.3 }} />
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', letterSpacing: '0.12em', fontWeight: 700 }}
          >
            FLEET MANAGEMENT
          </Typography>
        </Stack>

        {/* Right Side: Time and Theme Toggle (Strictly at the end) */}
        <Stack 
          direction="row" 
          alignItems="center" 
          spacing={2.5}
          sx={{ ml: 'auto' }} // Failsafe: pushes this stack to the far right even if the layout shifts
        >
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              {mode === 'dark' ? 'Night' : 'Day'}
            </Typography>
            <Switch size="small" checked={mode === 'dark'} onChange={toggleColorMode} color="primary" />
            {mode === 'dark' ? (
              <DarkModeRoundedIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            ) : (
              <LightModeRoundedIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            )}
          </Stack>
        </Stack>
      </Stack>
    </Box>
  );
}