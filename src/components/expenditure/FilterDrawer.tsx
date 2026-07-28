import React from 'react';
import {
  Box,
  Drawer,
  Typography,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Slider,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Button,
} from '@mui/material';
import { Close } from '@mui/icons-material';

interface FilterState {
  dateRange: { from: string; to: string };
  year: string;
  categories: string[];
  amountRange: [number, number];
}

interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
  tempFilters: FilterState;
  setTempFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  availableYears: string[];
  allCategories: string[];
  onApply: () => void;
  onReset: () => void;
}

const FilterDrawer: React.FC<FilterDrawerProps> = ({
  open,
  onClose,
  tempFilters,
  setTempFilters,
  availableYears,
  allCategories,
  onApply,
  onReset,
}) => {
  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: { xs: '100vw', sm: 400 }, p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h6">Filters</Typography>
          <IconButton onClick={onClose}>
            <Close />
          </IconButton>
        </Box>

        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>Year</InputLabel>
          <Select
            value={tempFilters.year}
            onChange={e => setTempFilters({ ...tempFilters, year: e.target.value })}
            label="Year"
          >
            <MenuItem value="">All Years</MenuItem>
            {availableYears.map(year => (
              <MenuItem key={year} value={year}>
                {year}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          fullWidth
          type="date"
          label="From Date"
          value={tempFilters.dateRange.from}
          onChange={e =>
            setTempFilters({
              ...tempFilters,
              dateRange: { ...tempFilters.dateRange, from: e.target.value }
            })
          }
          InputLabelProps={{ shrink: true }}
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          type="date"
          label="To Date"
          value={tempFilters.dateRange.to}
          onChange={e =>
            setTempFilters({
              ...tempFilters,
              dateRange: { ...tempFilters.dateRange, to: e.target.value }
            })
          }
          InputLabelProps={{ shrink: true }}
          sx={{ mb: 2 }}
        />

        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Amount Range: ₹{tempFilters.amountRange[0].toLocaleString()} - ₹{tempFilters.amountRange[1].toLocaleString()}
        </Typography>
        <Slider
          value={tempFilters.amountRange}
          onChange={(_, newValue) =>
            setTempFilters({ ...tempFilters, amountRange: newValue as [number, number] })
          }
          min={0}
          max={1000000}
          step={1000}
          valueLabelDisplay="auto"
          valueLabelFormat={(value) => `₹${(value / 1000).toFixed(0)}k`}
          sx={{ mb: 3 }}
        />

        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Categories
        </Typography>
        <FormGroup sx={{ mb: 3, maxHeight: 300, overflow: 'auto' }}>
          {allCategories.map(category => (
            <FormControlLabel
              key={category}
              control={
                <Checkbox
                  checked={tempFilters.categories.includes(category)}
                  onChange={e => {
                    if (e.target.checked) {
                      setTempFilters({
                        ...tempFilters,
                        categories: [...tempFilters.categories, category]
                      });
                    } else {
                      setTempFilters({
                        ...tempFilters,
                        categories: tempFilters.categories.filter(c => c !== category)
                      });
                    }
                  }}
                />
              }
              label={category}
            />
          ))}
        </FormGroup>

        <Box display="flex" gap={2}>
          <Button variant="contained" onClick={onApply} fullWidth>
            Apply
          </Button>
          <Button variant="outlined" onClick={onReset} fullWidth>
            Reset
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
};

export default FilterDrawer;
