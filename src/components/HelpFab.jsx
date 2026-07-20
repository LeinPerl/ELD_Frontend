import { useState } from 'react';
import { Fab, Popover, Box, Typography, Stack } from '@mui/material';
import HelpOutlineRoundedIcon from '@mui/icons-material/HelpOutlineRounded';

export default function HelpFab() {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  return (
    <>
      <Fab
        size="medium"
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          bgcolor: 'background.paper',
          color: 'text.primary',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: 'none',
          '&:hover': { bgcolor: 'background.paper', borderColor: 'primary.main' },
        }}
      >
        <HelpOutlineRoundedIcon />
      </Fab>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ mt: -1.5 }}
      >
            <Box sx={{ p: 2.5, maxWidth: 280 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
        Hours of Service (HOS) Rules
      </Typography>

      <Stack spacing={1}>
        <Typography variant="body2" color="text.secondary">
          • 70-hour / 8-day duty cycle.
        </Typography>

        <Typography variant="body2" color="text.secondary">
          • Maximum 11 driving hours.
        </Typography>

        <Typography variant="body2" color="text.secondary">
          • Maximum 14-hour duty window.
        </Typography>

        <Typography variant="body2" color="text.secondary">
          • 30-minute break after 8 driving hours.
        </Typography>

        <Typography variant="body2" color="text.secondary">
          • Fuel stop every 1,000 miles.
        </Typography>

        <Typography variant="body2" color="text.secondary">
          • Pickup duration: 1 hour.
        </Typography>

        <Typography variant="body2" color="text.secondary">
          • Drop-off duration: 1 hour.
        </Typography>

        <Typography variant="body2" color="text.secondary">
          • No adverse driving conditions.
        </Typography>

        <Typography variant="body2" color="text.secondary">
          • Long trips generate multiple ELD logs.
        </Typography>
      </Stack>
    </Box>  
      </Popover>
    </>
  );
}
