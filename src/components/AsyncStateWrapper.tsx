import React from 'react';
import { Box, Alert, Button } from '@mui/material';

interface AsyncStateWrapperProps {
  loading: boolean;
  error?: string | null;
  onRetry?: () => void;
  isEmpty?: boolean;
  emptyMessage?: string;
  skeleton: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Standardizes the loading/error/empty treatment across pages: a
 * layout-shaped skeleton while loading, a themed Alert (with optional
 * retry) on error, and an info Alert for a genuinely empty result -
 * replacing the ad-hoc "raw <div>Loading...</div>" and "no handling at
 * all" patterns that previously varied per page.
 */
const AsyncStateWrapper: React.FC<AsyncStateWrapperProps> = ({
  loading,
  error,
  onRetry,
  isEmpty,
  emptyMessage,
  skeleton,
  children,
}) => {
  if (loading) {
    return <>{skeleton}</>;
  }

  if (error) {
    return (
      <Box sx={{ p: { xs: 2, md: 3 } }}>
        <Alert
          severity="error"
          action={
            onRetry ? (
              <Button color="inherit" size="small" onClick={onRetry}>
                Retry
              </Button>
            ) : undefined
          }
        >
          {error}
        </Alert>
      </Box>
    );
  }

  if (isEmpty) {
    return (
      <Box sx={{ p: { xs: 2, md: 3 } }}>
        <Alert severity="info">{emptyMessage || 'No data available.'}</Alert>
      </Box>
    );
  }

  return <>{children}</>;
};

export default AsyncStateWrapper;
