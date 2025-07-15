import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/redux/store'; 

// Define a type for the token
interface AuthToken {
    accessToken: string;
    idToken: string;
    refreshToken: string;
}

// Define a type for the slice state
interface AuthState {
    user: any | null; // Replace 'any' with a proper User type when available
    token: AuthToken | null;
}

// Function to get token from local storage
const getTokenFromLocalStorage = (): AuthToken | null => {
    const tokenString = localStorage.getItem('token');
    if (tokenString) {
        try {
            return JSON.parse(tokenString) as AuthToken;
        } catch (error) {
            console.error("Failed to parse token from localStorage", error);
            localStorage.removeItem('token');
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
    name: 'auth',
    initialState,
    reducers: {
        logIn: (state, action: PayloadAction<{ user: any; token: AuthToken }>) => {
            state.user = action.payload.user;
            state.token = action.payload.token;
            localStorage.setItem('token', JSON.stringify(action.payload.token));
        },
        logOut: (state) => {
            state.user = null;
            state.token = null;
            localStorage.removeItem('token');
        },
    },
});

export const { logIn, logOut } = authSlice.actions;

// Selectors to be used in components
export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectCurrentToken = (state: RootState) => state.auth.token;
export const selectIsLoggedIn = (state: RootState): boolean => !!state.auth.token;

export default authSlice.reducer;