import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

// Admin login
export const adminLogin = createAsyncThunk(
    'admin/login',
    async (adminData, { rejectWithValue }) => {
        try {
            const { email, password } = adminData;
            const response = await axios.post(
                `${process.env.REACT_APP_SERVER_URL || 'http://localhost:3001'}/admin/login`,
                { email, password }
            );
            
            localStorage.setItem('admin', JSON.stringify(response.data.admin));
            localStorage.setItem('adminToken', response.data.token);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Admin login failed");
        }
    }
);

// Get all products (admin)
export const fetchAdminProducts = createAsyncThunk(
    'admin/fetchProducts',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `${process.env.REACT_APP_SERVER_URL || 'http://localhost:3001'}/admin/products`
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Failed to fetch products");
        }
    }
);

// Delete product
export const deleteProduct = createAsyncThunk(
    'admin/deleteProduct',
    async (productId, { rejectWithValue }) => {
        try {
            const response = await axios.delete(
                `${process.env.REACT_APP_SERVER_URL || 'http://localhost:3001'}/admin/products/${productId}`
            );
            return { productId, message: response.data.message };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Failed to delete product");
        }
    }
);

// Add product (using existing endpoint)
export const addProduct = createAsyncThunk(
    'admin/addProduct',
    async (productData, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${process.env.REACT_APP_SERVER_URL || 'http://localhost:3001'}/products`,
                productData
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Failed to add product");
        }
    }
);

// Update product
export const updateProduct = createAsyncThunk(
    'admin/updateProduct',
    async ({ id, ...productData }, { rejectWithValue }) => {
        try {
            const response = await axios.put(
                `${process.env.REACT_APP_SERVER_URL || 'http://localhost:3001'}/admin/products/${id}`,
                productData
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Failed to update product");
        }
    }
);

const loadAdminFromStorage = () => {
    try {
        const adminStr = localStorage.getItem('admin');
        const token = localStorage.getItem('adminToken');
        if (adminStr && token) {
            const admin = JSON.parse(adminStr);
            return { admin, token, isAdminLogin: true };
        }
    } catch (error) {
        console.error('Error loading admin from storage:', error);
    }
    return { admin: null, token: null, isAdminLogin: false };
};

const initialState = {
    ...loadAdminFromStorage(),
    products: [],
    status: 'idle',
    error: null,
    message: null
};

export const AdminSlice = createSlice({
    name: 'admin',
    initialState,
    reducers: {
        adminLogout: (state) => {
            localStorage.removeItem('admin');
            localStorage.removeItem('adminToken');
            state.admin = null;
            state.token = null;
            state.isAdminLogin = false;
            state.message = "Admin logged out";
        },
        clearAdminError: (state) => {
            state.error = null;
            state.message = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Admin login
            .addCase(adminLogin.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(adminLogin.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.admin = action.payload.admin;
                state.token = action.payload.token;
                state.isAdminLogin = true;
                state.message = action.payload.message;
                state.error = null;
            })
            .addCase(adminLogin.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
                state.isAdminLogin = false;
            })
            // Fetch admin products
            .addCase(fetchAdminProducts.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchAdminProducts.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.products = action.payload;
                state.error = null;
            })
            .addCase(fetchAdminProducts.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            // Delete product
            .addCase(deleteProduct.fulfilled, (state, action) => {
                state.products = state.products.filter(p => p._id !== action.payload.productId);
                state.message = action.payload.message;
            })
            // Add product
            .addCase(addProduct.fulfilled, (state, action) => {
                state.products.unshift(action.payload);
                state.message = "Product added successfully";
            })
            // Update product
            .addCase(updateProduct.fulfilled, (state, action) => {
                const index = state.products.findIndex(p => p._id === action.payload._id);
                if (index !== -1) {
                    state.products[index] = action.payload;
                }
                state.message = "Product updated successfully";
            });
    }
});

export const { adminLogout, clearAdminError } = AdminSlice.actions;
export default AdminSlice.reducer;