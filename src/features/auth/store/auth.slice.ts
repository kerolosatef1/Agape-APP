import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { IAuthState, ILoginFormData, IOrganization, IUser } from "../types/auth.types";
import { authService } from "../services/auth.service";
import { TokenService } from "../../../shared/lib/secure-store/token.service";

// ─── Async Thunks ───

export const loginThunk = createAsyncThunk(
  "auth/login",
  async (data: ILoginFormData, { rejectWithValue }) => {
    try {
      const response = await authService.login(data);

      if (response.isAuthenticated && response.token) {
        // Store token securely (replaces NextAuth session)
        await TokenService.setToken(response.token);
        if (response.refreshToken) {
          await TokenService.setRefreshToken(response.refreshToken);
        }

        const user: IUser = {
          userName: response.userName,
          email: response.email,
          organizationId: response.organizationId,
          roles: response.roles,
          token: response.token,
          expiresOn: response.expiresOn,
        };

        // Cache user data for offline access
        await TokenService.setUserData(user);
        return user;
      }

      return rejectWithValue(response.message || "Login failed");
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data ||
        "Something went wrong";
      return rejectWithValue(
        typeof message === "string" ? message : "Login failed"
      );
    }
  }
);

export const logoutThunk = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
    } catch {
      // Logout from server failed — still clear local data
    } finally {
      await TokenService.clearAll();
    }
  }
);

export const restoreSessionThunk = createAsyncThunk(
  "auth/restoreSession",
  async (_, { rejectWithValue }) => {
    try {
      const token = await TokenService.getToken();
      if (!token) return rejectWithValue("No token");

      const user = await TokenService.getUserData<IUser>();
      if (!user) return rejectWithValue("No user data");

      return user;
    } catch {
      return rejectWithValue("Failed to restore session");
    }
  }
);

// ─── Slice ───

const initialState: IAuthState = {
  userData: null,
  currentOrganization: null,
  isLoading: true, // true until session restore completes
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUserData(state, action: PayloadAction<IUser | null>) {
      state.userData = action.payload;
    },
    setCurrentOrganization(
      state,
      action: PayloadAction<IOrganization | null>
    ) {
      state.currentOrganization = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.userData = action.payload;
        state.isLoading = false;
      })
      .addCase(loginThunk.rejected, (state) => {
        state.userData = null;
        state.isLoading = false;
      });

    // Logout
    builder.addCase(logoutThunk.fulfilled, (state) => {
      state.userData = null;
      state.currentOrganization = null;
      state.isLoading = false;
    });

    // Restore session (on app launch)
    builder
      .addCase(restoreSessionThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(restoreSessionThunk.fulfilled, (state, action) => {
        state.userData = action.payload;
        state.isLoading = false;
      })
      .addCase(restoreSessionThunk.rejected, (state) => {
        state.userData = null;
        state.isLoading = false;
      });
  },
});

export const { setUserData, setCurrentOrganization } = authSlice.actions;
export default authSlice.reducer;
