import { useEffect, useState } from 'react';
import { Box, Stack, Typography, Switch, Divider } from '@mui/material';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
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
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        rowGap={1}
      >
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

        <Stack direction="row" alignItems="center" spacing={2.5}>
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
            <Typography
              variant="caption"
              sx={{ fontWeight: 700, letterSpacing: '0.08em', color: 'success.main' }}
            >
              ONLINE
            </Typography>
          </Stack>

          <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
            {time} · {utcLabel}
          </Typography>

          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              {mode === 'dark' ? 'Night' : 'Day'}
            </Typography>
            <Switch size="small" checked={mode === 'dark'} onChange={toggleColorMode} color="primary" />
            <DarkModeRoundedIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
          </Stack>
        </Stack>
      </Stack>
    </Box>
  );
}
