import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@/redux/store";

// Define a type for the token
interface AuthToken {
  accessToken: string;
  idToken: string;
  refreshToken: string;
}

// Define a type for the slice state
interface AuthState {
  user: UserCore | null; // Replace 'any' with a proper User type when available
  token: AuthToken | null;
}

export interface UserBaseApiResponse {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  location?: string;
  expertise?: string;
  img?: string;
  hide_email: boolean;
  hide_number: boolean;
}

export interface UserCore {
  id: string;
  email: string;
  phone: string;
  is_verified: boolean;
  email_verified: boolean;
  phone_verified: boolean;
  email_verification_sent_at: any;
  phone_verification_sent_at: any;
  next_verification_due: any;
  last_verification_type: any;
  created: string;
  subscription_type: string;
  invitation_id: any;
  is_invited: boolean;
  is_invitation_accepted: boolean;
  role: any;
  company_id: any;
  company_name: any;
  name: string;
  username: any;
  location: any;
  caption: string;
  website: any;
  experience: any;
  speciality: any;
  team_members: number;
  img: any;
  cover_img: any;
  profile_upload_status: string;
  social_media: SocialMedia;
  show_profile: boolean;
  hide_email: boolean;
  hide_number: boolean;
  last_login: any;
  last_seen: any;
  updated_at: string;
}

export interface UserSearchResult {
  id: string;
  displayName: string;
  email: string;
  phone: string;
  location: string;
  expertise?: string;
  img?: string;
}

export interface SocialMedia {
  facebook: string | undefined;
  youtube: string | undefined;
  instagram: string | undefined;
  linkedin: string | undefined;
}

// Function to get token from local storage
const getTokenFromLocalStorage = (): AuthToken | null => {
  const tokenString = localStorage.getItem("token");
  if (tokenString) {
    try {
      return JSON.parse(tokenString) as AuthToken;
    } catch (error) {
      console.error("Failed to parse token from localStorage", error);
      localStorage.removeItem("token");
      return null;
    }
  }
  return null;
};

// Define the initial state
const initialState: AuthState = {
  user: null,
  token: getTokenFromLocalStorage(),
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logIn: (state, action: PayloadAction<{ user: any; token: AuthToken }>) => {
      state.token = action.payload.token;
      localStorage.setItem("token", JSON.stringify(action.payload.token));
    },
    logOut: (state) => {
      console.log("calling logout");
      state.user = null;
      state.token = null;
      localStorage.removeItem("token");
    },
    updateToken: (
      state,
      action: PayloadAction<{ accessToken: string; idToken: string }>,
    ) => {
      if (state.token) {
        state.token.accessToken = action.payload.accessToken;
        state.token.idToken = action.payload.idToken;
        localStorage.setItem("token", JSON.stringify(state.token));
      }
    },
    setUser: (state, action: PayloadAction<UserCore>) => {
      state.user = action.payload;
    },
  },
});

export const { logIn, logOut, updateToken, setUser } = authSlice.actions;

// Selectors to be used in components
export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectCurrentToken = (state: RootState) => state.auth.token;
export const selectIsLoggedIn = (state: RootState): boolean =>
  !!state.auth.token;

export default authSlice.reducer;
