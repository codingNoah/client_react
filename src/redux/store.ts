import { configureStore } from "@reduxjs/toolkit";
import { authApi } from "./api/auth/authApi";
import authReducer from "./api/auth/userSlice";
import messagingReducer from "./api/messaging/messagingSlice";
import { messagingApi } from "./api/messaging/messagingApi";

export const store = configureStore({
  reducer: {
    [authApi.reducerPath]: authApi.reducer,
    auth: authReducer,
    messaging: messagingReducer,
    [messagingApi.reducerPath]: messagingApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat([authApi.middleware, messagingApi.middleware]),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
