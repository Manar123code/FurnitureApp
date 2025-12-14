import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

// Helper functions for localStorage
const loadCartFromStorage = () => {
    try {
        const cartStr = localStorage.getItem('cart');
        return cartStr ? JSON.parse(cartStr) : [];
    } catch (error) {
        console.error('Error loading cart from storage:', error);
        return [];
    }
};

const saveCartToStorage = (cart) => {
    try {
        localStorage.setItem('cart', JSON.stringify(cart));
    } catch (error) {
        console.error('Error saving cart to storage:', error);
    }
};

// For demo/testing - no server calls needed
export const addToCart = createAsyncThunk(
    'cart/addToCart',
    async ({ product, quantity = 1 }, { getState }) => {
        return { product, quantity, userId: getState().users.user?._id };
    }
);

export const removeFromCart = createAsyncThunk(
    'cart/removeFromCart',
    async (productId, { getState }) => {
        return { productId, userId: getState().users.user?._id };
    }
);

export const clearCart = createAsyncThunk(
    'cart/clearCart',
    async (_, { getState }) => {
        return { userId: getState().users.user?._id };
    }
);

const initialState = {
    items: loadCartFromStorage(),
    status: 'idle',
    error: null
};

export const CartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        updateQuantity: (state, action) => {
            const { productId, quantity } = action.payload;
            const itemIndex = state.items.findIndex(item => item.product._id === productId);
            
            if (itemIndex !== -1) {
                if (quantity <= 0) {
                    state.items.splice(itemIndex, 1);
                } else {
                    state.items[itemIndex].quantity = quantity;
                }
                saveCartToStorage(state.items);
            }
        },
        // Reset cart when user logs out
        resetCart: (state) => {
            state.items = [];
            saveCartToStorage([]);
        }
    },
    extraReducers: (builder) => {
        builder
            // Add to cart
            .addCase(addToCart.fulfilled, (state, action) => {
                const { product, quantity } = action.payload;
                const existingItemIndex = state.items.findIndex(
                    item => item.product._id === product._id
                );
                
                if (existingItemIndex !== -1) {
                    // Update quantity if item already exists
                    state.items[existingItemIndex].quantity += quantity;
                } else {
                    // Add new item
                    state.items.push({ 
                        product, 
                        quantity 
                    });
                }
                
                saveCartToStorage(state.items);
            })
            // Remove from cart
            .addCase(removeFromCart.fulfilled, (state, action) => {
                const { productId } = action.payload;
                state.items = state.items.filter(item => item.product._id !== productId);
                saveCartToStorage(state.items);
            })
            // Clear cart
            .addCase(clearCart.fulfilled, (state) => {
                state.items = [];
                saveCartToStorage([]);
            });
    }
});

export const { updateQuantity, resetCart } = CartSlice.actions;
export default CartSlice.reducer;