import { configureStore } from "@reduxjs/toolkit";
import { authApi } from "./api/auth/authApi";
import authReducer from "./api/auth/userSlice";
import messagingReducer from "./api/messaging/messagingSlice";
import { messagingApi } from "./api/messaging/messagingApi";
import { baseApi } from "./api/baseApi";
import { resetApiOnLogoutMiddleware } from "./middleware/resetApiOnLogout"; // Adjust path as needed
import reportsReducer from "./api/reports/reportsSlice";
import notificationReducer from "./api/notifications/notificationSlice";
import { notificationApi } from "./api/notifications/notificationApi";

export const store = configureStore({
  reducer: {
    [authApi.reducerPath]: authApi.reducer,
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
    messaging: messagingReducer,
    [messagingApi.reducerPath]: messagingApi.reducer,
    notifications: notificationReducer,
    [notificationApi.reducerPath]: notificationApi.reducer,
    reports: reportsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat([
      authApi.middleware,
      baseApi.middleware,
      messagingApi.middleware,
      notificationApi.middleware,
      resetApiOnLogoutMiddleware,
    ]),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
