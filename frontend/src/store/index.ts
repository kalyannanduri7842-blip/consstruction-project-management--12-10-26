import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';

export type UserRole =
  | 'SUPER_ADMIN'
  | 'COMPANY_ADMIN'
  | 'PROJECT_MANAGER'
  | 'SITE_ENGINEER'
  | 'SITE_SUPERVISOR'
  | 'CONTRACTOR'
  | 'PROCUREMENT_MANAGER'
  | 'CLIENT';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  companyId?: string;
  clientId?: string;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
}

const savedUser = localStorage.getItem('buildcore_user');
const initialState: AuthState = {
  user: savedUser ? JSON.parse(savedUser) : null,
  accessToken: localStorage.getItem('buildcore_token'),
  refreshToken: localStorage.getItem('buildcore_refresh'),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession: (
      state,
      action: PayloadAction<{ user: AuthUser; accessToken: string; refreshToken?: string }>
    ) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      if (action.payload.refreshToken) {
        state.refreshToken = action.payload.refreshToken;
        localStorage.setItem('buildcore_refresh', action.payload.refreshToken);
      }
      localStorage.setItem('buildcore_user', JSON.stringify(action.payload.user));
      localStorage.setItem('buildcore_token', action.payload.accessToken);
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      localStorage.removeItem('buildcore_user');
      localStorage.removeItem('buildcore_token');
      localStorage.removeItem('buildcore_refresh');
    },
  },
});

export const { setSession, logout } = authSlice.actions;

export const store = configureStore({
  reducer: { auth: authSlice.reducer },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
