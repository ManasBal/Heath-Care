import { useSelector, useDispatch } from 'react-redux';
import { loginUser, registerUser, logoutUser, fetchMe } from '../store/slices/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, token, loading, error, isAuthenticated } = useSelector((state) => state.auth);

  return {
    user, token, loading, error, isAuthenticated,
    login: (data) => dispatch(loginUser(data)),
    register: (data) => dispatch(registerUser(data)),
    logout: () => dispatch(logoutUser()),
    refreshUser: () => dispatch(fetchMe()),
    isAdmin: user?.role === 'admin',
    isDoctor: user?.role === 'doctor',
    isHospitalManager: user?.role === 'hospital_manager',
  };
};
