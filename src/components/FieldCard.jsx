import { Box, Stack, Typography, IconButton } from '@mui/material';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import { dataFont } from '../theme/theme';

export default function FieldCard({
  index,
  indexColor = 'text.secondary',
  label,
  pin = false,
  pinActive = false,
  onPinClick,
  children,
}) {
  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: pinActive ? 'primary.main' : 'divider',
        borderRadius: 1.5,
        p: 2.25,
        bgcolor: 'background.paper',
        transition: 'border-color 120ms ease',
        height: '100%',
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.25 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography
            component="span"
            sx={{ fontFamily: dataFont, fontSize: '0.7rem', fontWeight: 700, color: indexColor }}
          >
            {index}
          </Typography>
          <Typography
            variant="caption"
            sx={{ fontWeight: 700, letterSpacing: '0.1em', color: 'text.secondary' }}
          >
            {label}
          </Typography>
        </Stack>

        {pin && (
          <IconButton
            size="small"
            onClick={onPinClick}
            title="Pin on the map below"
            sx={{
              border: '1px solid',
              borderColor: pinActive ? 'primary.main' : 'divider',
              borderRadius: 1,
              color: pinActive ? 'primary.main' : 'text.secondary',
              bgcolor: pinActive ? 'rgba(245,166,35,0.14)' : 'transparent',
            }}
          >
            <PlaceRoundedIcon fontSize="small" />
          </IconButton>
        )}
      </Stack>

      {children}
    </Box>
  );
}
