import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Typography,
  Box,
  Stack,
  InputAdornment,
} from '@mui/material';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded';
import { dataFont } from '../theme/theme';

const DAY_LABELS = ['7 days ago', '6 days ago', '5 days ago', '4 days ago', '3 days ago', '2 days ago', 'Yesterday'];

export default function AddPastLogsDialog({ open, onClose, onSubmit, submitting, externalError, onDirty }) {
  const [hours, setHours] = useState(Array(7).fill(''));
  const [error, setError] = useState('');

  const handleChange = (index) => (e) => {
    const next = [...hours];
    next[index] = e.target.value;
    setHours(next);
    if (error) setError('');
    if (onDirty) onDirty();
  };

  const handleSubmit = () => {
    const parsed = hours.map((h) => Number(h));
    if (parsed.some((h) => Number.isNaN(h) || h < 0 || h > 24)) {
      setError('Enter each day as hours between 0 and 24.');
      return;
    }
    onSubmit(parsed);
  };

  const total = hours.reduce((sum, h) => sum + (Number(h) || 0), 0);
  const displayError = error || externalError;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
            maxWidth: 640,
            bgcolor: 'background.default',
            border: '1px solid',
            borderColor: 'rgba(245, 166, 35, 0.25)',
            overflow: 'hidden',
            position: 'relative',
          },
        },
      }}
    >
      {/* Alert strip */}
      <Box
        sx={{
          height: 4,
          width: '100%',
          background: 'linear-gradient(90deg, #b5750f 0%, #F5A623 50%, #b5750f 100%)',
        }}
      />

      <Box sx={{ px: 3, pt: 3, pb: 1 }}>
        <Stack direction="row" spacing={2} alignItems="flex-start">
          <Box
            sx={{
              flexShrink: 0,
              width: 44,
              height: 44,
              borderRadius: 2,
              bgcolor: 'rgba(245, 166, 35, 0.12)',
              border: '1px solid',
              borderColor: 'rgba(245, 166, 35, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <HistoryRoundedIcon sx={{ fontSize: 22, color: 'primary.main' }} />
          </Box>

          <Box sx={{ pt: 0.25 }}>
            <Typography
              sx={{
                fontSize: '0.7rem',
                fontWeight: 800,
                letterSpacing: '0.08em',
                color: 'primary.main',
                mb: 0.4,
              }}
            >
              ROLLING RECAPTURE
            </Typography>
            <Typography sx={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', lineHeight: 1.3 }}>
              Add Past Daily Logs
            </Typography>
          </Box>
        </Stack>
      </Box>

      <Box
        sx={{
          borderBottom: '1px solid',
          borderColor: 'rgba(255,255,255,0.08)',
          mx: 3,
          mt: 2,
        }}
      />

      <DialogContent sx={{ px: 3, pt: 2.5, pb: 1 }}>
        {/* Context box */}
        <Box
          sx={{
            p: 2,
            mb: 2.5,
            borderRadius: 2,
            bgcolor: 'rgba(245, 166, 35, 0.08)',
            border: '1px solid',
            borderColor: 'rgba(245, 166, 35, 0.25)',
          }}
        >
          <Typography sx={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 }}>
            Enter your actual on-duty hours for each of the last
            7 days. The system will recalculate the available cycle hours using the{' '}
            <Box component="span" sx={{ fontFamily: 'monospace', fontWeight: 700, color: 'primary.main' }}>
              FMCSA 70-hour / 8-day rule
            </Box>
            .
          </Typography>
        </Box>

        <Typography
          sx={{
            fontSize: '0.7rem',
            fontWeight: 800,
            letterSpacing: '0.08em',
            color: 'text.secondary',
            mb: 1.25,
          }}
        >
          DAILY ON-DUTY HOURS
        </Typography>

        <Grid container spacing={2} sx={{ mb: displayError ? 2 : 0.5 }}>
          {DAY_LABELS.map((label, index) => (
            <Grid key={label} size={{ xs: 6, sm: 4 }}>
              <TextField
                label={label}
                type="number"
                fullWidth
                size="small"
                placeholder="0"
                value={hours[index]}
                onChange={handleChange(index)}
                slotProps={{
                  htmlInput: { min: 0, max: 24, step: 0.5 },
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <Typography sx={{ fontFamily: dataFont, fontSize: '0.75rem', color: 'text.secondary' }}>
                          hrs
                        </Typography>
                      </InputAdornment>
                    ),
                    sx: { fontFamily: dataFont, fontWeight: 600 },
                  },
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 1.5,
                    bgcolor: 'rgba(255,255,255,0.03)',
                    '& fieldset': { borderColor: 'rgba(255,255,255,0.12)' },
                    '&:hover fieldset': { borderColor: 'rgba(245, 166, 35, 0.4)' },
                    '&.Mui-focused fieldset': { borderColor: 'primary.main' },
                  },
                }}
              />
            </Grid>
          ))}
        </Grid>

        {/* Error box, styled to match the compliance-alert system in red */}
        {displayError && (
          <Box
            sx={{
              p: 1.5,
              mb: 2,
              borderRadius: 1.5,
              bgcolor: 'rgba(211, 47, 47, 0.08)',
              border: '1px solid',
              borderColor: 'rgba(211, 47, 47, 0.3)',
            }}
          >
            <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'error.main' }}>
              {displayError}
            </Typography>
          </Box>
        )}

        {/* Total footer note */}
        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1 }}>
          <ScheduleRoundedIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
          <Typography sx={{ fontSize: '0.75rem', color: 'text.disabled' }}>
            Total:{' '}
            <Box component="span" sx={{ fontFamily: dataFont, fontWeight: 700, color: 'text.secondary' }}>
              {total} hrs
            </Box>{' '}
            over the last 7 days
          </Typography>
        </Stack>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          pb: 3,
          pt: 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 1.5,
          flexWrap: 'wrap',
        }}
      >
        <Button
          onClick={onClose}
          sx={{
            color: 'text.secondary',
            fontWeight: 600,
            textTransform: 'none',
            border: '1px solid',
            borderColor: 'rgba(255,255,255,0.12)',
            borderRadius: 1.5,
            px: 2,
          }}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          disabled={submitting}
          startIcon={<AutorenewRoundedIcon sx={{ fontSize: 18 }} />}
          sx={{
            fontWeight: 700,
            borderRadius: 1.5,
            textTransform: 'none',
            px: 2.5,
          }}
        >
          {submitting ? 'Recalculating…' : 'Recalculate Cycle'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
