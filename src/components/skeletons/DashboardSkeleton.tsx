import React from 'react';
import { Box, Card, CardContent, Grid, Skeleton } from '@mui/material';
import TableSkeleton from './TableSkeleton';

/**
 * Mirrors Dashboard.tsx's actual layout (stat-card row, chart block,
 * dues table) so the loading state occupies roughly the same shape as
 * the real content instead of a single centered spinner.
 */
const DashboardSkeleton: React.FC = () => {
  return (
    <Box>
      <Skeleton variant="text" width={240} height={48} sx={{ mb: 2 }} />
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Skeleton variant="text" width="60%" />
                <Skeleton variant="text" width="40%" height={40} />
                <Skeleton variant="text" width="80%" />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Skeleton variant="rectangular" height={300} />
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Skeleton variant="text" width={200} sx={{ mb: 2 }} />
          <TableSkeleton rows={6} columns={3} />
        </CardContent>
      </Card>
    </Box>
  );
};

export default DashboardSkeleton;
