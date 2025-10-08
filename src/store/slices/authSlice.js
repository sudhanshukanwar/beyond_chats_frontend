import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  token: localStorage.getItem('token') || null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { token, user } = action.payload || {};
      if (token) {
        localStorage.setItem('token', token);
        state.token = token;
      }
      state.user = user ?? state.user;
    },
    clearAuth: (state) => {
      localStorage.removeItem('token');
      state.token = null;
      state.user = null;
    },
  },
});

export const { setCredentials, clearAuth } = authSlice.actions;
export default authSlice.reducer;


