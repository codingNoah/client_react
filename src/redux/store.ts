import { configureStore } from "@reduxjs/toolkit";
import { authApi } from "./api/auth/authApi";
import authReducer from "./api/auth/userSlice";
import messagingReducer from "./api/messaging/messagingSlice";
import { messagingApi } from "./api/messaging/messagingApi";
import { baseApi } from "./api/baseApi";
import { resetApiOnLogoutMiddleware } from "./middleware/resetApiOnLogout"; // Adjust path as needed
import reportsReducer from "./api/reports/reportsSlice";
import { presentationsApi } from "./api/presentations/presentationsApi";
import notificationReducer from "./api/notifications/notificationSlice";
import { notificationApi } from "./api/notifications/notificationApi";
import { goBaseApi } from "./api/goBaseApi";
import crmReducer from "./api/crm/crmSlice";

export const store = configureStore({
  reducer: {
    [authApi.reducerPath]: authApi.reducer,
    [baseApi.reducerPath]: baseApi.reducer,
    [goBaseApi.reducerPath]: goBaseApi.reducer,
    [presentationsApi.reducerPath]: presentationsApi.reducer,
    auth: authReducer,
    messaging: messagingReducer,
    [messagingApi.reducerPath]: messagingApi.reducer,
    notifications: notificationReducer,
    [notificationApi.reducerPath]: notificationApi.reducer,
    reports: reportsReducer,
    crm: crmReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat([
      goBaseApi.middleware,
      authApi.middleware,
      baseApi.middleware,
      presentationsApi.middleware,
      messagingApi.middleware,
      notificationApi.middleware,
      resetApiOnLogoutMiddleware,
    ]),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
