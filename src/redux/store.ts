import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import receiptReducer from './receiptSlice';
import dashboardReducer from './dashboardSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    receipt: receiptReducer,
    dashboard: dashboardReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
