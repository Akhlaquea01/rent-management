import React from 'react';
import { Box, Card, CardContent, Grid, Skeleton } from '@mui/material';
import TableSkeleton from './TableSkeleton';

/**
 * Mirrors Reports.tsx's layout (summary card row + payment status
 * table) for the loading state.
 */
const ReportsSkeleton: React.FC = () => {
  return (
    <Box>
      <Skeleton variant="text" width={220} height={48} sx={{ mb: 2 }} />
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {Array.from({ length: 3 }).map((_, i) => (
          <Grid item xs={12} md={4} key={i}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Skeleton variant="text" width="60%" />
                <Skeleton variant="text" width="40%" height={40} />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Card>
        <CardContent>
          <Skeleton variant="text" width={260} sx={{ mb: 2 }} />
          <TableSkeleton rows={8} columns={5} />
        </CardContent>
      </Card>
    </Box>
  );
};

export default ReportsSkeleton;
