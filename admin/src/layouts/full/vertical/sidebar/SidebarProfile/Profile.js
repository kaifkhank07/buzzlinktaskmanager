import React, { useContext } from 'react';
import { Box, Avatar, Typography, IconButton, Tooltip, useMediaQuery } from '@mui/material';
import { useNavigate } from 'react-router';

import { CustomizerContext } from 'src/context/CustomizerContext';
import { MyContext } from 'src/context/MyContext/MyContext';

import img1 from 'src/assets/images/profile/user-1.jpg';

import { IconPower } from '@tabler/icons';

export const Profile = () => {
  const { isSidebarHover, isCollapse } = useContext(CustomizerContext);

  const { user, logout } = useContext(MyContext);

  const navigate = useNavigate();

  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));

  const hideMenu = lgUp ? isCollapse === 'mini-sidebar' && !isSidebarHover : false;

  const handleLogout = () => {
    logout();
    navigate('/auth/login2');
  };

  return (
    <Box
      display="flex"
      alignItems="center"
      gap={2}
      sx={{
        m: 3,
        p: 2,
        bgcolor: 'secondary.light',
        borderRadius: 2,
      }}
    >
      {!hideMenu && (
        <>
          <Avatar src={img1} alt={user?.name || 'User'} />

          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" color="textPrimary" noWrap>
              {user?.name || 'User'}
            </Typography>

            <Typography variant="caption" color="textSecondary" display="block">
              {user?.role?.name || 'user'}
            </Typography>
          </Box>

          <Box sx={{ ml: 'auto' }}>
            <Tooltip title="Logout">
              <IconButton color="error" onClick={handleLogout} size="small">
                <IconPower size={20} />
              </IconButton>
            </Tooltip>
          </Box>
        </>
      )}
    </Box>
  );
};
