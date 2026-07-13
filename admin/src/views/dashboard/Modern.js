import React, { useContext, useEffect } from 'react';
import { Box } from '@mui/material';
import { Grid } from '@mui/material';

import TopCards from '../../components/dashboards/modern/TopCards';
import YearlyBreakup from '../../components/dashboards/modern/YearlyBreakup';
import TopPerformers from '../../components/dashboards/modern/TopPerformers';
import Welcome from 'src/layouts/full/shared/welcome/Welcome';

import { MyContext } from '../../context/MyContext/MyContext';

const Modern = () => {
  // const { dashboardStats, fetchDashboardStats } = useContext(MyContext);

  // useEffect(() => {
    // fetchDashboardStats();
  // }, []);

  return (
    <Box>
      <Grid container spacing={3}>
        {/* Top cards representing primary stats */}
        {/* <Grid size={12}>
          <TopCards stats={dashboardStats} />
        </Grid> */}

        {/* Recent users list table */}
        {/* <Grid size={{ xs: 12, lg: 8 }}>
          <TopPerformers stats={dashboardStats} />
        </Grid> */}

        {/* Division breakdown donut chart */}
        {/* <Grid size={{ xs: 12, lg: 4 }}>
          <YearlyBreakup stats={dashboardStats} />
        </Grid> */}
      </Grid>
      <Welcome />
    </Box>
  );
};

export default Modern;
