import React from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@mui/material/styles';
import { Stack, Typography, Avatar, Box } from '@mui/material';
import { IconArrowUpLeft } from '@tabler/icons';

import { Grid } from '@mui/material';

import DashboardCard from '../../shared/DashboardCard';

const YearlyBreakup = ({ stats }) => {
  // chart color
  const theme = useTheme();
  const primary = theme.palette.primary.main;
  const primarylight = theme.palette.primary.light;
  const successlight = theme.palette.success.light;

  const divisionData = stats?.divisionStats ?? [];
  const totalUsers = stats?.users?.total ?? 0;

  const series = divisionData.map((d) => d.count);
  const labels = divisionData.map((d) => d.division);
  const colors = [
    '#FF6B6B',
    '#FA896B',
    '#4CAF50',
    '#FF9800',
    '#9C27B0',
    '#FFAE1F',
    '#13DEB9',
    '#00ACC1',
    '#845EF7',
    '#49BEFF',
    primary,
    primarylight,
  ];

  // chart
  const optionscolumnchart = {
    chart: {
      type: 'donut',
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      toolbar: {
        show: false,
      },
    },

    labels,

    colors: colors.slice(0, series.length),

    legend: {
      show: true,
      position: 'bottom',
      fontSize: '12px',
      itemMargin: {
        horizontal: 8,
        vertical: 4,
      },
    },

    stroke: {
      width: 2,
    },

    dataLabels: {
      enabled: false,
    },

    tooltip: {
      y: {
        formatter: (value) => `${value} Users`,
      },
    },

    plotOptions: {
      pie: {
        donut: {
          size: '65%',
          labels: {
            show: true,

            total: {
              show: true,
              label: 'Users',
              formatter: () => totalUsers,
            },
          },
        },
      },
    },
  };

  return (
    <DashboardCard title="Users by Division">
      <Grid container spacing={3}>
        {/* column */}
        <Grid size={7}>
          <Typography variant="h3" fontWeight="700">
            {totalUsers}
          </Typography>
          <Stack direction="row" spacing={1} mt={1} alignItems="center">
            <Typography variant="subtitle2" color="textSecondary">
              Total Registered Users
            </Typography>
          </Stack>
          <Stack
            spacing={1.5}
            mt={3}
            sx={{
              maxHeight: 180,
              overflowY: 'auto',
              pr: 1,
            }}
          >
            {divisionData.length > 0 ? (
              divisionData.map((division, index) => {
                const color = colors[index % colors.length];

                return (
                  <Stack
                    key={division.division}
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Avatar
                        sx={{
                          width: 10,
                          height: 10,
                          bgcolor: color,
                        }}
                      />
                      <Typography variant="subtitle2" color="textSecondary">
                        {division.division}
                      </Typography>
                    </Stack>

                    <Typography variant="subtitle2" fontWeight={600}>
                      {division.count}
                    </Typography>
                  </Stack>
                );
              })
            ) : (
              <Typography variant="body2" color="textSecondary">
                No divisions found
              </Typography>
            )}
          </Stack>
        </Grid>
        {/* column */}
        <Grid size={5}>
          <Box>
            {divisionData.length > 0 ? (
              <Chart options={optionscolumnchart} series={series} type="donut" height={260} />
            ) : (
              <Typography align="center">Loading...</Typography>
            )}
          </Box>
        </Grid>
      </Grid>
    </DashboardCard>
  );
};

export default YearlyBreakup;
