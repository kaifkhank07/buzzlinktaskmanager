import { Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { MyContext } from '../context/MyContext/MyContext';
import Spinner from '../views/spinner/Spinner';

const AuthGuard = ({ children }) => {
  const { user, authLoading } = useContext(MyContext);

  if (authLoading) {
    return <Spinner />;
  }

  if (!user) {
    return <Navigate to="/auth/login2" replace />;
  }

  return children;
};

export default AuthGuard;
