import React from 'react';
import { Box, Typography } from '@mui/material';
import { ArrowDownward, ArrowUpward } from '@mui/icons-material';

interface Transaction {
  date: string;
  type: string;
  amount: number;
  description?: string;
}

interface TransactionTimelineProps {
  transactions: Transaction[];
}

/**
 * Vertical timeline replacing the plain transactions table: a dot marker
 * colored by transaction type (deposit vs deduction), connected by a line,
 * with the same date/type/amount/description data as before.
 */
const TransactionTimeline: React.FC<TransactionTimelineProps> = ({ transactions }) => {
  return (
    <Box sx={{ position: 'relative', pl: 3 }}>
      <Box
        sx={{
          position: 'absolute',
          left: 11,
          top: 4,
          bottom: 4,
          width: 2,
          bgcolor: 'divider',
        }}
      />
      {transactions.map((transaction, idx) => {
        const isDeposit = transaction.type === 'Deposit';
        const color = isDeposit ? 'success.main' : 'warning.main';
        return (
          <Box
            key={idx}
            sx={{
              position: 'relative',
              pb: idx === transactions.length - 1 ? 0 : 2.5,
              transition: (t) => t.transitions.create('transform'),
              '&:hover': { transform: 'translateX(2px)' },
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                left: -24,
                top: 2,
                width: 18,
                height: 18,
                borderRadius: '50%',
                bgcolor: color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isDeposit ? (
                <ArrowDownward sx={{ fontSize: 12, color: 'common.white' }} />
              ) : (
                <ArrowUpward sx={{ fontSize: 12, color: 'common.white' }} />
              )}
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
              <Typography variant="body2">
                {transaction.description || transaction.type}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 'bold', color, whiteSpace: 'nowrap' }}>
                {isDeposit ? '+' : '-'}₹{transaction.amount.toLocaleString()}
              </Typography>
            </Box>
            <Typography variant="caption" color="text.secondary">
              {new Date(transaction.date).toLocaleDateString()}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
};

export default TransactionTimeline;
