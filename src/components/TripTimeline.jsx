import { Box, Typography, Stack } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded';
import { colors } from '../theme/theme';

export default function TripTimeline({ days }) {
  return (
    <Stack spacing={3}>
      {days.map((day) => (
        <Box key={day.day}>
          <Typography
            variant="subtitle2"
            sx={{
              color: 'primary.main',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              mb: 1.25,
            }}
          >
            Day {day.day}
          </Typography>
          <Stack spacing={1}>
            {day.events.map((event, i) => (
              <Stack direction="row" spacing={1.25} alignItems="center" key={i}>
                {event.done ? (
                  <CheckCircleRoundedIcon sx={{ fontSize: 18, color: colors.success }} />
                ) : (
                  <RadioButtonUncheckedRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                )}
                <Typography variant="body2" color="text.primary">
                  {event.label}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
      ))}
    </Stack>
  );
}
