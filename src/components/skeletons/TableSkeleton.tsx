import React from 'react';
import { Box, Skeleton } from '@mui/material';

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
}

/**
 * Row-shaped skeleton placeholder for tables, used while a page's data
 * is still loading instead of leaving a blank/empty-looking table.
 */
const TableSkeleton: React.FC<TableSkeletonProps> = ({ rows = 6, columns = 4 }) => {
  return (
    <Box>
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <Box key={rowIdx} sx={{ display: 'flex', gap: 2, py: 1 }}>
          {Array.from({ length: columns }).map((__, colIdx) => (
            <Skeleton
              key={colIdx}
              variant="text"
              sx={{ flex: colIdx === 0 ? 1.5 : 1, fontSize: '1.5rem' }}
            />
          ))}
        </Box>
      ))}
    </Box>
  );
};

export default TableSkeleton;
