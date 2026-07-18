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
            Quick tips
          </Typography>
          <Stack spacing={1}>
            <Typography variant="body2" color="text.secondary">
              Type a place name for live search suggestions.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Tap a field's pin icon, then click the map to mark that spot exactly.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Cycle hours use the 70-hour / 8-day rule.
            </Typography>
          </Stack>
        </Box>
      </Popover>
    </>
  );
}
