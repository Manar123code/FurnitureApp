import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

// Register
export const registerUser = createAsyncThunk(
    'users/register',
    async (userData, { rejectWithValue }) => {
        try {
            const { email, phone, address, password, name } = userData;
            const response = await axios.post(
                `${process.env.REACT_APP_SERVER_URL || 'http://localhost:3001'}/register`,
                { email, phone, address, password, name }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Registration failed");
        }
    }
);

// Login
export const userLogin = createAsyncThunk(
    'users/login',
    async (userData, { rejectWithValue }) => {
        try {
            const { email, password } = userData;
            const response = await axios.post(
                `${process.env.REACT_APP_SERVER_URL || 'http://localhost:3001'}/login`,
                { email, password }
            );
            // Store user in localStorage
            localStorage.setItem('user', JSON.stringify(response.data.user));
            localStorage.setItem('token', response.data.token || 'mock-token');
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Login failed");
        }
    }
);


// Get user profile from server
export const getProfile = createAsyncThunk(
    'users/getProfile',
    async (_, { getState, rejectWithValue }) => {
        try {
            const state = getState();
            const token = state.users.token;
            const userId = state.users.user?._id;
            
            if (!userId) {
                return rejectWithValue("No user ID found");
            }
            
            const response = await axios.get(
                `${process.env.REACT_APP_SERVER_URL || 'http://localhost:3001'}/profile/${userId}`,
                {
                    headers: { 'Authorization': `Bearer ${token}` }
                }
            );
            return { user: response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Failed to load profile");
        }
    }
);
// Logout
export const logout = createAsyncThunk(
    'users/logout',
    async (_, { rejectWithValue }) => {
        try {
            // Clear localStorage
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            return { message: "Logout successful" };
        } catch (error) {
            return rejectWithValue("Logout failed");
        }
    }
);

// Load user from localStorage on initial load
const loadUserFromStorage = () => {
    try {
        const userStr = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        if (userStr && token) {
            const user = JSON.parse(userStr);
            return { user, token, isLogin: true };
        }
    } catch (error) {
        console.error('Error loading user from storage:', error);
    }
    return { user: null, token: null, isLogin: false };
};

const initialState = {
    ...loadUserFromStorage(),
    status: 'idle',
    message: null,
    error: null
};

export const UserSlice = createSlice({
    name: 'users',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
            state.message = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Register
            .addCase(registerUser.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.message = action.payload.message;
                state.error = null;
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            // Login
            .addCase(userLogin.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(userLogin.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.isLogin = true;
                state.message = action.payload.message;
                state.error = null;
            })
            .addCase(userLogin.rejected, (state, action) => {
                state.status = 'failed';
                state.isLogin = false;
                state.user = null;
                state.token = null;
                state.error = action.payload;
            })
            // Get Profile
            .addCase(getProfile.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(getProfile.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.user = action.payload.user;
                state.isLogin = true;
                state.error = null;
            })
            .addCase(getProfile.rejected, (state, action) => {
                state.status = 'failed';
                state.isLogin = false;
                state.user = null;
                state.token = null;
                state.error = action.payload;
            })
            // Logout
            .addCase(logout.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(logout.fulfilled, (state) => {
                state.status = 'succeeded';
                state.isLogin = false;
                state.user = null;
                state.token = null;
                state.message = 'Logout successful';
                state.error = null;
            })
            .addCase(logout.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    }
});

export const { clearError } = UserSlice.actions;
export default UserSlice.reducer;