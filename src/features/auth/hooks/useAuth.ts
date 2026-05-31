import { useCallback } from "react";
import { router } from "expo-router";
import { useAppDispatch, useAppSelector } from "../../../shared/lib/rtk/hooks";
import {
  loginThunk,
  logoutThunk,
  restoreSessionThunk,
} from "../store/auth.slice";
import { TLoginInput } from "../validation/auth.validation";
import { Alert } from "react-native";

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const { userData, isLoading } = useAppSelector((state) => state.auth);

  const login = useCallback(
  async (data: TLoginInput) => {
    const result = await dispatch(loginThunk(data)).unwrap();
    router.replace("/(dashboard)");   // مصحّح من /(tabs)
    return result;
  },
  [dispatch]
);

  const logout = useCallback(async () => {
    await dispatch(logoutThunk());
    router.replace("/(auth)/login");
  }, [dispatch]);

  const restoreSession = useCallback(async () => {
    await dispatch(restoreSessionThunk());
  }, [dispatch]);

  return {
    user: userData,
    isLoading,
    isAuthenticated: !!userData,
    login,
    logout,
    restoreSession,
  };
};
