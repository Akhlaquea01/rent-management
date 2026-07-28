import React from 'react';
import {
  Card,
  CardContent,
  Box,
  Grid,
  Typography,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface CollectionGraphsProps {
  shopsArray: any[];
  selectedYear: string;
}

const CollectionGraphs: React.FC<CollectionGraphsProps> = ({ shopsArray, selectedYear }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Calculate monthly collection data
  const getMonthlyCollectionData = () => {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth(); // 0-based (0 = Jan, 11 = Dec)

    // Use full month names as they are stored in the data
    const fullMonths = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    // Abbreviated names for display
    const shortMonths = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    const selectedYearNum = parseInt(selectedYear);
    const monthsToShow = selectedYearNum === currentYear
      ? fullMonths.slice(0, currentMonth + 1) // Show only up to current month
      : fullMonths; // Show all months for past years

    const monthlyData = monthsToShow.map((fullMonth, index) => {
      let totalCollected = 0;
      let totalExpected = 0;
      let totalDues = 0;

      shopsArray.forEach(shop => {
        const monthData = shop.monthlyData?.[fullMonth];
        const rentAmount = shop.rentAmount || 0;

        if (monthData) {
          const paid = monthData.paid || 0;
          const rent = monthData.rent || rentAmount;

          totalCollected += paid;
          totalExpected += rent;
          totalDues += Math.max(0, rent - paid);
        } else {
          // If no data for the month, assume rent is due
          totalExpected += rentAmount;
          totalDues += rentAmount;
        }
      });

      return {
        month: shortMonths[index], // Use short name for display
        fullMonth, // Keep full name for data lookup
        collected: totalCollected,
        expected: totalExpected,
        dues: Math.max(0, totalDues),
      };
    });

    return monthlyData;
  };

  // Calculate collection vs dues summary
  const getCollectionSummary = () => {
    // Use the same logic as Dashboard for consistency
    const totalCollected = shopsArray.reduce((sum: number, shop: any) => {
      const monthlyData = shop.monthlyData || {};
      return sum + (Object.values(monthlyData) as any[]).reduce(
        (monthSum: number, month: any) => monthSum + (Number(month.paid) || 0),
        0
      );
    }, 0);

    // Use the same dues calculation as Dashboard
    const totalDues = shopsArray.reduce(
      (sum: number, shop: any) => sum + (shop.previousYearDues?.totalDues || 0),
      0
    );

    return {
      totalCollected,
      totalDues,
      collectionRate: (totalCollected + totalDues) > 0 ? (totalCollected / (totalCollected + totalDues)) * 100 : 0,
    };
  };

  const monthlyData = getMonthlyCollectionData();
  const summary = getCollectionSummary();

  // Collection rate trend (cumulative)
  const getCollectionRateTrend = () => {
    let cumulativeCollected = 0;
    let cumulativeExpected = 0;

    return monthlyData.map(monthData => {
      cumulativeCollected += monthData.collected;
      cumulativeExpected += monthData.expected;

      return {
        month: monthData.month,
        rate: cumulativeExpected > 0 ? (cumulativeCollected / cumulativeExpected) * 100 : 0,
      };
    });
  };

  const collectionRateTrend = getCollectionRateTrend();

  const collectionSummaryData = [
    { name: 'Collected', value: summary.totalCollected },
    { name: 'Pending Dues', value: summary.totalDues },
  ];

  const titleFontSize = isMobile ? 12 : 14;
  const chartHeight = isMobile ? 300 : 400;
  const currencyTick = (value: number) => `₹${value.toLocaleString()}`;
  const currencyTooltip = (value: number) => `₹${value.toLocaleString()}`;

  return (
    <Box>
      {/* Charts */}
      <Grid container spacing={isMobile ? 2 : 3}>
        <Grid item xs={12} lg={12}>
          <Card>
            <CardContent>
              <Typography align="center" sx={{ fontSize: titleFontSize, fontWeight: 500, mb: 1 }}>
                Monthly Collection vs Expected - {selectedYear}
              </Typography>
              <Box sx={{ height: chartHeight }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={currencyTick} width={70} />
                    <Tooltip formatter={currencyTooltip} />
                    <Legend />
                    <Bar dataKey="collected" name="Collected" fill="rgba(46, 125, 50, 0.8)" />
                    <Bar dataKey="expected" name="Expected" fill="rgba(33, 150, 243, 0.8)" />
                    <Bar dataKey="dues" name="Dues" fill="rgba(244, 67, 54, 0.8)" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography align="center" sx={{ fontSize: titleFontSize, fontWeight: 500, mb: 1 }}>
                Cumulative Collection Rate - {selectedYear}
              </Typography>
              <Box sx={{ height: chartHeight }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={collectionRateTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 11 }}
                      tickFormatter={(value) => `${value}%`}
                      width={50}
                    />
                    <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="rate"
                      name="Collection Rate (%)"
                      stroke="rgba(156, 39, 176, 1)"
                      fill="rgba(156, 39, 176, 0.2)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography align="center" sx={{ fontSize: titleFontSize, fontWeight: 500, mb: 1 }}>
                Collection Summary - {selectedYear}
              </Typography>
              <Box sx={{ height: chartHeight }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={collectionSummaryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="45%"
                      outerRadius="75%"
                      paddingAngle={2}
                    >
                      <Cell fill="rgba(46, 125, 50, 0.8)" />
                      <Cell fill="rgba(244, 67, 54, 0.8)" />
                    </Pie>
                    <Tooltip formatter={currencyTooltip} />
                    <Legend verticalAlign="bottom" />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CollectionGraphs;
