import {
  Button,
  Dialog,
  DialogContent,
  DialogActions,
  Box,
  Stack,
  Typography,
} from '@mui/material';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import AccessTimeFilledRoundedIcon from '@mui/icons-material/AccessTimeFilledRounded';

// notice: the actual message from the backend (differs if this is showing
// after a past-logs recalculation vs. the very first time the cycle limit
// was hit). Falls back to a sensible generic message if none was passed.
//
// allowRestart: when false, a 34-hour restart isn't actually an available
// choice here (the cycle isn't exhausted — the trip just needs more hours
// than are left, and a restart is elective, not required) so the "Apply
// 34hr Delay" button is hidden and only Cancel / Add Past Daily Logs show.
export default function RestartDialog({
  open,
  onClose,
  onConfirmRestart,
  onAddLogs,
  cycleUsed,
  notice,
  allowRestart = true,
}) {
  const fallbackMessage = (
    <>
      You have completely used all <strong>{cycleUsed || 70} hours</strong> of your available
      cycle. Because no historical daily log history was provided, the system cannot calculate an
      automated rolling recapture.
    </>
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
            maxWidth: 640,
            width: '100%',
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
            <WarningAmberRoundedIcon sx={{ fontSize: 22, color: 'primary.main' }} />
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
              HOS COMPLIANCE ALERT
            </Typography>
            <Typography sx={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', lineHeight: 1.3 }}>
              {allowRestart ? 'Cycle Limit Reached — 70/8 Rule' : 'Insufficient Cycle Hours'}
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
        {/* Notice box */}
        <Box
          sx={{
            p: 2,
            mb: 2,
            borderRadius: 2,
            bgcolor: 'rgba(245, 166, 35, 0.08)',
            border: '1px solid',
            borderColor: 'rgba(245, 166, 35, 0.25)',
          }}
        >
          <Typography sx={{ fontSize: '0.9rem', fontWeight: 700, color: 'primary.main', lineHeight: 1.55 }}>
            {notice || fallbackMessage}
          </Typography>
        </Box>

        {/* Action required box */}
        <Box
          sx={{
            p: 2,
            mb: 2,
            borderRadius: 2,
            bgcolor: 'rgba(255,255,255,0.03)',
            border: '1px solid',
            borderColor: 'rgba(255,255,255,0.08)',
          }}
        >
          <Typography
            sx={{
              fontSize: '0.7rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: 'text.secondary',
              mb: 1,
            }}
          >
            ACTION REQUIRED
          </Typography>
          <Typography sx={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.65 }}>
            {allowRestart
              ? 'You must either inject a mandatory 34-hour rest delay to clear the cycle, or provide your recent driving history to calculate potential rolling hour recaptures.'
              : "Add the driver's past 7 days of on-duty logs so the system can calculate any available recaptured hours."}
          </Typography>
        </Box>

        {/* Regulatory footer note */}
        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1 }}>
          <ScheduleRoundedIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
          <Typography sx={{ fontSize: '0.75rem', color: 'text.disabled' }}>
            Per FMCSA 49 CFR §395.3 — 70-hour / 8-day rule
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

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ width: { xs: '100%', sm: 'auto' }, alignItems: 'center', flex: { xs: '1 1 100%', sm: 'initial' } }}
        >
          <Button
            variant={allowRestart ? 'outlined' : 'contained'}
            color="primary"
            onClick={onAddLogs}
            startIcon={<DescriptionOutlinedIcon sx={{ fontSize: 18 }} />}
            sx={{
              ...(allowRestart
                ? {
                    borderColor: 'rgba(255,255,255,0.16)',
                    color: 'text.primary',
                    '&:hover': { borderColor: 'primary.main', bgcolor: 'rgba(245, 166, 35, 0.08)' },
                  }
                : {}),
              fontWeight: allowRestart ? 600 : 700,
              borderRadius: 1.5,
              textTransform: 'none',
              px: allowRestart ? 2 : 2.5,
              width: { xs: '100%', sm: 'auto' },
            }}
          >
            Add Past Daily Logs
          </Button>

          {allowRestart && (
            <Button
              variant="contained"
              color="primary"
              onClick={onConfirmRestart}
              startIcon={<AccessTimeFilledRoundedIcon sx={{ fontSize: 18 }} />}
              sx={{
                fontWeight: 700,
                borderRadius: 1.5,
                textTransform: 'none',
                px: 2.5,
                width: { xs: '100%', sm: 'auto' },
              }}
            >
              Apply 34hr Delay
            </Button>
          )}
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
