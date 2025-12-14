import { configureStore } from '@reduxjs/toolkit';
import usersReducer from "../features/UserSlice";
import productsReducer from "../features/ProductSlice";
import cartReducer from "../features/CartSlice";
import ordersReducer from "../features/OrderSlice";
import adminReducer from "../features/AdminSlice"
export const store = configureStore({
  reducer: {
    users: usersReducer,
    products: productsReducer,
    cart: cartReducer,
    orders: ordersReducer,
    admin: adminReducer,

  },
});