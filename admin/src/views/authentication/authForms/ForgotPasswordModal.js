import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Stack,
  IconButton,
  InputAdornment,
  LinearProgress,
} from '@mui/material';
import { Close, Visibility, VisibilityOff } from '@mui/icons-material';
import axios from 'axios';
import { toast } from 'react-toastify';

export default function ForgotPasswordModal({ open, onClose }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Stored strictly in React state for security
  const [resetToken, setResetToken] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleClose = () => {
    setStep(1);
    setEmail('');
    setOtp('');
    setPassword('');
    setConfirmPassword('');
    setResetToken('');
    setErrorMsg('');
    setLoading(false);
    onClose();
  };

  // Step 1: Request OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setErrorMsg('');

    try {
      const response = await axios.post('/api/user/admin/forgot-password', { email: email.trim() });
      if (response.data.success) {
        toast.success(response.data.message || 'OTP sent successfully!');
        setStep(2);
      } else {
        setErrorMsg(response.data.message || 'Failed to send OTP.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (otp.length !== 6 || !/^\d+$/.test(otp)) {
      setErrorMsg('OTP must be exactly 6 numeric digits.');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('/api/user/admin/verify-forgot-password-otp', {
        email: email.trim(),
        otp,
      });

      if (response.data.success && response.data.token) {
        toast.success(response.data.message || 'OTP verified successfully!');
        setResetToken(response.data.token);
        setStep(3);
      } else {
        setErrorMsg(response.data.message || 'Invalid OTP.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        '/api/user/admin/reset-password',
        { password },
        {
          headers: {
            Authorization: `Bearer ${resetToken}`,
          },
        }
      );

      if (response.data.success) {
        toast.success(response.data.message || 'Password reset successfully!');
        handleClose();
      } else {
        setErrorMsg(response.data.message || 'Password reset failed.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={loading ? undefined : handleClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h5" fontWeight="700">
          {step === 1 && 'Forgot Password'}
          {step === 2 && 'Verify OTP'}
          {step === 3 && 'Set New Password'}
        </Typography>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          disabled={loading}
          sx={{
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <Close />
        </IconButton>
      </DialogTitle>

      <Box sx={{ width: '100%', px: 2 }}>
        <LinearProgress variant="determinate" value={(step / 3) * 100} />
      </Box>

      <DialogContent sx={{ p: 3, pt: 2 }}>
        <Typography variant="body2" color="text.secondary" mb={3}>
          {step === 1 && 'Enter your email address below to receive a 6-digit numeric verification code.'}
          {step === 2 && `Enter the 6-digit verification code sent to ${email}.`}
          {step === 3 && 'Enter your new secure password below to update your account.'}
        </Typography>

        {errorMsg && (
          <Box
            sx={{
              mb: 3,
              p: 1.5,
              borderRadius: 1,
              bgcolor: 'error.light',
              color: 'error.contrastText',
              border: '1px solid',
              borderColor: 'error.main',
            }}
          >
            <Typography variant="body2">{errorMsg}</Typography>
          </Box>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <form onSubmit={handleRequestOtp}>
            <Stack spacing={2}>
              <TextField
                label="Email Address"
                type="email"
                fullWidth
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
              <Button type="submit" variant="contained" color="primary" fullWidth size="large" disabled={loading || !email}>
                {loading ? 'Sending OTP...' : 'Send OTP Code'}
              </Button>
            </Stack>
          </form>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp}>
            <Stack spacing={2}>
              <TextField
                label="6-Digit OTP"
                type="text"
                fullWidth
                required
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                disabled={loading}
                inputProps={{
                  style: { textAlign: 'center', letterSpacing: '8px', fontSize: '20px', fontWeight: 'bold' },
                }}
              />
              <Stack direction="row" spacing={2}>
                <Button variant="outlined" onClick={() => setStep(1)} disabled={loading} fullWidth>
                  Back
                </Button>
                <Button type="submit" variant="contained" color="primary" fullWidth disabled={loading || otp.length !== 6}>
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </Button>
              </Stack>
            </Stack>
          </form>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <form onSubmit={handleResetPassword}>
            <Stack spacing={2}>
              <TextField
                label="New Password"
                type={showPassword ? 'text' : 'password'}
                fullWidth
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Confirm Password"
                type={showConfirmPassword ? 'text' : 'password'}
                fullWidth
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Button type="submit" variant="contained" color="primary" fullWidth size="large" disabled={loading || !password || !confirmPassword}>
                {loading ? 'Resetting...' : 'Reset Password'}
              </Button>
            </Stack>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
