import React from 'react';
import { Box, Typography } from '@mui/material';

interface ChartTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  labelPrefix: string;
  valueLabel: string;
}

/**
 * Shared tooltip for the several single-value Recharts views (timeline,
 * yearly, cumulative) that previously had near-identical, independently
 * duplicated tooltip components differing only in their label wording.
 */
const ChartTooltip: React.FC<ChartTooltipProps> = ({ active, payload, label, labelPrefix, valueLabel }) => {
  if (active && payload && payload.length) {
    return (
      <Box
        sx={{
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          border: '1px solid #ccc',
          borderRadius: 1,
          padding: 2,
          boxShadow: 2,
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 1 }}>
          {labelPrefix}: {label}
        </Typography>
        <Typography variant="body2" color="primary">
          {valueLabel}: ₹{payload[0].value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </Typography>
      </Box>
    );
  }
  return null;
};

export default ChartTooltip;
