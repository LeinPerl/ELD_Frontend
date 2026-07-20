import { useEffect, useRef, useState } from 'react';
import { Autocomplete, TextField, CircularProgress } from '@mui/material';
import { searchPlaces } from '../api/geocode';
import FieldCard from './FieldCard';

// value shape: { label: string, lat: number|null, lng: number|null }
export default function LocationPicker({
  index,
  indexColor,
  label,
  placeholder,
  value,
  onChange,
  error,
  helperText,
  pinActive,
  onPinClick,
}) {
  const [inputValue, setInputValue] = useState(value?.label || '');
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  // Keep visible text in sync if the value changes from outside
  // (e.g. after a pin is dropped on the shared map).
  useEffect(() => {
    setInputValue(value?.label || '');
  }, [value?.label]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!inputValue || inputValue.trim().length < 3) {
      setOptions([]);
      return undefined;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      const results = await searchPlaces(inputValue);
      setOptions(results);
      setLoading(false);
    }, 400);
    return () => clearTimeout(debounceRef.current);
  }, [inputValue]);

  return (
    <FieldCard index={index} indexColor={indexColor} label={label} pin pinActive={pinActive} onPinClick={onPinClick}>
      <Autocomplete
        freeSolo
        fullWidth
        filterOptions={(x) => x} // Nominatim already filtered server-side
        options={options}
        loading={loading}
        getOptionLabel={(opt) => (typeof opt === 'string' ? opt : opt.label)}
        isOptionEqualToValue={(opt, val) => opt.label === (val?.label ?? val)}
        inputValue={inputValue}
        onInputChange={(e, newInput, reason) => {
          setInputValue(newInput);
          if (reason === 'input') onChange({ label: newInput, lat: null, lng: null });
        }}
        onChange={(e, newValue) => {
          if (newValue && typeof newValue !== 'string') {
            onChange(newValue);
            setInputValue(newValue.label);
          }
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            variant="standard"
            placeholder={placeholder}
            error={error}
            helperText={helperText}
            slotProps={{
              ...params.slotProps,
              input: {
                ...params.slotProps?.input,
                disableUnderline: true,
                sx: { fontSize: '1.05rem', fontWeight: 500 },
                endAdornment: (
                  <>
                    {loading ? <CircularProgress size={14} sx={{ mr: 1 }} /> : null}
                    {params.slotProps?.input?.endAdornment}
                  </>
                ),
              },
            }}
          />
        )}
      />
    </FieldCard>
  );
}
