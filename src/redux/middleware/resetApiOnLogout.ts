import type { Middleware } from "@reduxjs/toolkit";
import { authSlice } from "../api/auth/userSlice"; // Adjust import as needed
import { authApi } from "../api/auth/authApi";
import { baseApi } from "../api/baseApi";

export const resetApiOnLogoutMiddleware: Middleware =
  (store) => (next) => (action) => {
    if (authSlice.actions.logOut.match(action)) {
      console.log("calling logout middle ware");
      store.dispatch(authApi.util.resetApiState());
      store.dispatch(baseApi.util.resetApiState());
    }
    return next(action);
  };
