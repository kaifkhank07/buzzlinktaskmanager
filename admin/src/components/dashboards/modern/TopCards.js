import React from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import { Grid } from '@mui/material';

import {
  IconUsers,
  IconUserCheck,
  IconUserX,
  IconVideo,
  IconEye,
  IconHierarchy,
} from '@tabler/icons-react';

const TopCards = ({ stats }) => {
  const topcards = [
    {
      icon: IconUsers,
      title: 'Total Users',
      digits: stats?.users?.total !== undefined ? String(stats.users.total) : '0',
      bgcolor: 'primary',
    },
    {
      icon: IconUserCheck,
      title: 'Active Users',
      digits: stats?.users?.active !== undefined ? String(stats.users.active) : '0',
      bgcolor: 'success',
    },
    {
      icon: IconUserX,
      title: 'Inactive Users',
      digits: stats?.users?.inactive !== undefined ? String(stats.users.inactive) : '0',
      bgcolor: 'error',
    },
    {
      icon: IconHierarchy,
      title: 'Divisions',
      digits: stats?.divisionStats?.length !== undefined ? String(stats.divisionStats.length) : '0',
      bgcolor: 'info',
    },
    {
      icon: IconVideo,
      title: 'Total Sessions',
      digits: stats?.streams?.total !== undefined ? String(stats.streams.total) : '0',
      bgcolor: 'warning',
    },
    // {
    //   icon: IconEye,
    //   title: 'Live Viewers',
    //   digits: stats?.streams?.activeLive?.viewers !== undefined ? String(stats.streams.activeLive.viewers) : '0',
    //   bgcolor: 'secondary',
    // },
  ];

  return (
    <Grid container spacing={3}>
      {topcards.map((topcard, i) => {
        const IconComponent = topcard.icon;
        return (
          <Grid size={{ xs: 12, sm: 4, lg: 2 }} key={i}>
            <Box bgcolor={topcard.bgcolor + '.light'} textAlign="center" borderRadius="8px" py={1}>
              <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <Box
                  sx={{
                    color: topcard.bgcolor + '.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IconComponent size={36} stroke={1.5} />
                </Box>
                <Typography
                  color={topcard.bgcolor + '.main'}
                  mt={1}
                  variant="subtitle1"
                  fontWeight={600}
                >
                  {topcard.title}
                </Typography>
                <Typography color={topcard.bgcolor + '.main'} variant="h4" fontWeight={600}>
                  {topcard.digits}
                </Typography>
              </CardContent>
            </Box>
          </Grid>
        );
      })}
    </Grid>
  );
};

export default TopCards;
