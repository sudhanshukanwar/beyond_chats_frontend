import React, { createContext, useContext, useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLoginMutation, useRegisterMutation, useMeQuery, useLogoutMutation } from '../store/slices/authApi';
import { setCredentials, clearAuth } from '../store/slices/authSlice';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const token = useSelector((s) => s.auth.token);
  const [loginReq] = useLoginMutation();
  const [registerReq] = useRegisterMutation();
  const [logoutReq] = useLogoutMutation();
  const { data: meData, isFetching, isError } = useMeQuery(undefined, { skip: !token });

  useEffect(() => {
    if (meData?.user) {
      dispatch(setCredentials({ user: meData.user }));
    }
    if (isError) {
      dispatch(clearAuth());
    }
  }, [meData, isError, dispatch]);

  const login = async (email, password) => {
    try {
      const res = await loginReq({ email, password }).unwrap();
      dispatch(setCredentials({ token: res.token, user: res.user }));
      return { success: true };
    } catch (e) {
      return { success: false, error: e?.data?.error || 'Login failed' };
    }
  };

  const register = async (username, email, password) => {
    try {
      const res = await registerReq({ username, email, password }).unwrap();
      dispatch(setCredentials({ token: res.token, user: res.user }));
      return { success: true };
    } catch (e) {
      return { success: false, error: e?.data?.error || 'Registration failed' };
    }
  };

  const logout = async () => {
    try { await logoutReq().unwrap(); } catch (_) {}
    dispatch(clearAuth());
  };

  const value = {
    user,
    token,
    loading: !!token && isFetching,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
