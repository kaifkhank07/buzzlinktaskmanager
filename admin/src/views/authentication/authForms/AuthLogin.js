import React, { useContext, useState } from 'react';
import { Box, Typography, Button, Stack, IconButton, InputAdornment } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useNavigate } from 'react-router';
import axios from 'axios';
import { toast } from 'react-toastify';

import CustomTextField from '../../../components/forms/theme-elements/CustomTextField';
import CustomFormLabel from '../../../components/forms/theme-elements/CustomFormLabel';
import { MyContext } from '../../../context/MyContext/MyContext';
import ForgotPasswordModal from './ForgotPasswordModal';

const AuthLogin = ({ title, subtitle, subtext }) => {
 const { login, authLoading } = useContext(MyContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotOpen, setIsForgotOpen] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email.trim()) {
      toast.error('Email is required');
      return;
    }

    if (!password.trim()) {
      toast.error('Password is required');
      return;
    }

    try {
      await login(email.trim(), password.trim());
      navigate('/dashboards/modern');
    } catch (error) {
      console.error("Login Form Error:", error);
    }
  };

  return (
    <>
      {title && (
        <Typography fontWeight="700" variant="h3" mb={1}>
          {title}
        </Typography>
      )}

      {subtext}

      <Stack>
        {/* Email */}
        <Box>
          <CustomFormLabel htmlFor="email">Email Address</CustomFormLabel>
          <CustomTextField
            id="email"
            fullWidth
            variant="outlined"
            placeholder="Enter email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Box>

        {/* Password */}
        <Box>
          <CustomFormLabel htmlFor="password">Password</CustomFormLabel>
          <CustomTextField
            id="password"
            fullWidth
            variant="outlined"
            placeholder="Enter password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton edge="end" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Box>
      </Stack>

      <Stack direction="row" justifyContent="flex-end" mt={1} mb={2}>
        <Typography
          onClick={() => setIsForgotOpen(true)}
          fontWeight="500"
          variant="subtitle2"
          sx={{
            textDecoration: 'none',
            color: 'primary.main',
            cursor: 'pointer',
            '&:hover': {
              textDecoration: 'underline'
            }
          }}
        >
          Forgot Password ?
        </Typography>
      </Stack>

      <Box marginTop={3}>
        <Button
          color="primary"
          variant="contained"
          size="large"
          fullWidth
          disabled={authLoading}
          onClick={handleLogin}
        >
          {authLoading ? 'Signing In...' : 'Sign In'}
        </Button>
      </Box>

      {subtitle}

      <ForgotPasswordModal open={isForgotOpen} onClose={() => setIsForgotOpen(false)} />
    </>
  );
};

export default AuthLogin;
