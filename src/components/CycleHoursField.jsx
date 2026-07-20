import { TextField } from '@mui/material';
import FieldCard from './FieldCard';

export default function CycleHoursField({ index, indexColor, value, onChange, error, helperText }) {
  return (
    <FieldCard index={index} indexColor={indexColor} label="Current Cycle Used (Hours)">
      <TextField
        variant="standard"
        type="number"
        fullWidth
        placeholder="0.0"
        value={value}
        onChange={onChange}
        error={error}
        helperText={helperText}
        slotProps={{ input: { disableUnderline: true, sx: { fontSize: '1.05rem', fontWeight: 500 } } }}
      />
    </FieldCard>
  );
}
