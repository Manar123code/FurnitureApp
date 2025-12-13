import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import UserModel from './Models/UserModel.js';
import ProductModel from './Models/ProductModel.js';
import CategoryModel from './Models/CategoryModel.js';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import OrderModel from './Models/OrderModel.js';
import AdminModel from './Models/AdminModel.js';

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());

const connStr = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_CLUSTER}/${process.env.DB_NAME}?retryWrites=true&w=majority`;
mongoose.connect(connStr);

// Admin login
app.post('/admin/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const admin = await AdminModel.findOne({ email });
        
        if (!admin) {
            return res.status(401).json({ message: "Invalid admin credentials" });
        }
        
        // Simple password check (in production, use bcrypt)
        if (password !== admin.password) {
            return res.status(401).json({ message: "Invalid password" });
        }
        
        res.status(200).json({ 
            admin: {
                _id: admin._id,
                email: admin.email,
                role: admin.role
            }, 
            message: "Admin login successful",
            token: "admin-mock-token"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Admin login failed" });
    }
});

// Create admin (one-time setup)
app.post('/admin/create', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const existingAdmin = await AdminModel.findOne({ email });
        if (existingAdmin) {
            return res.status(400).json({ message: "Admin already exists" });
        }
        
        const admin = new AdminModel({
            email,
            password // In production, hash this: await bcrypt.hash(password, 10)
        });
        
        await admin.save();
        res.status(201).json({ message: "Admin created successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to create admin" });
    }
});
// ========== ADMIN PRODUCT MANAGEMENT ==========

// Get all products (admin view - includes all details)
app.get('/admin/products', async (req, res) => {
    try {
        const products = await ProductModel.find().sort({ createdAt: -1 });
        res.status(200).json(products);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch products" });
    }
});

// Delete product (admin only)
app.delete('/admin/products/:id', async (req, res) => {
    try {
        const product = await ProductModel.findByIdAndDelete(req.params.id);
        
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        
        res.status(200).json({ 
            message: "Product deleted successfully",
            deletedProduct: product
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to delete product" });
    }
});

// Update product (admin only)
app.put('/admin/products/:id', async (req, res) => {
    try {
        const product = await ProductModel.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        
        res.status(200).json(product);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to update product" });
    }
});
// User Registration
app.post('/register', async (req, res) => {
    try {
        const { email, phone, address, password, name } = req.body;
        
        // Check if user exists
        const existingUser = await UserModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }
        
        const hashedPass = await bcrypt.hash(password, 10);
        const user = new UserModel({
            email: email,
            phone: phone,
            address: address,
            password: hashedPass,
            name: name || email.split('@')[0]
        });
        
        await user.save();
        res.status(201).json({ user: user, message: "Registration successful" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "An error occurred" });
    }
});

// Login
app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await UserModel.findOne({ email: email });
        
        if (!user) {
            return res.status(401).json({ message: "Invalid email" });
        }
        
        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ message: "Incorrect password" });
        }
        
        res.status(200).json({ 
            user: user, 
            message: "Login successful",
            token: "mock-jwt-token" // In production, use real JWT
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "An error occurred" });
    }
});

// Logout
app.post("/logout", async (req, res) => {
    res.status(200).json({ message: "Logout successful" });
});

// PRODUCT CRUD OPERATIONS

// Get all products
app.get('/products', async (req, res) => {
    try {
        const products = await ProductModel.find();
        res.status(200).json(products);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch products" });
    }
});

// Get single product
app.get('/products/:id', async (req, res) => {
    try {
        const product = await ProductModel.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.status(200).json(product);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch product" });
    }
});
// Get user profile by ID
app.get('/profile/:userId', async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.userId).select('-password');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch profile" });
    }
});
// Create product
app.post('/products', async (req, res) => {
    try {
        const product = new ProductModel(req.body);
        await product.save();
        res.status(201).json(product);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to create product" });
    }
});

// Update product
app.put('/products/:id', async (req, res) => {
    try {
        const product = await ProductModel.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.status(200).json(product);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to update product" });
    }
});

// Delete product
app.delete('/products/:id', async (req, res) => {
    try {
        const product = await ProductModel.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to delete product" });
    }
});

// CART OPERATIONS

// Get user cart
app.get('/cart/:userId', async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.userId).populate('cart.product');
        res.status(200).json(user.cart || []);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch cart" });
    }
});

// Add to cart
app.post('/cart/add', async (req, res) => {
    try {
        const { userId, productId, quantity = 1 } = req.body;
        
        const user = await UserModel.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        // Check if product already in cart
        const existingItem = user.cart.find(item => 
            item.product.toString() === productId
        );
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            user.cart.push({ product: productId, quantity });
        }
        
        await user.save();
        const updatedUser = await UserModel.findById(userId).populate('cart.product');
        res.status(200).json(updatedUser.cart);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to add to cart" });
    }
});

// Remove from cart
app.post('/cart/remove', async (req, res) => {
    try {
        const { userId, productId } = req.body;
        
        const user = await UserModel.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        user.cart = user.cart.filter(item => 
            item.product.toString() !== productId
        );
        
        await user.save();
        const updatedUser = await UserModel.findById(userId).populate('cart.product');
        res.status(200).json(updatedUser.cart);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to remove from cart" });
    }
});

// CATEGORY OPERATIONS

// Get all categories
app.get('/categories', async (req, res) => {
    try {
        const categories = await CategoryModel.find();
        res.status(200).json(categories);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch categories" });
    }
});

// Create category
app.post('/categories', async (req, res) => {
    try {
        const category = new CategoryModel(req.body);
        await category.save();
        res.status(201).json(category);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to create category" });
    }
});

// Create order
app.post('/orders', async (req, res) => {
    try {
        const { userId, items, totalAmount, shippingAddress, paymentMethod } = req.body;
        
        const order = new OrderModel({
            user: userId,
            items: items.map(item => ({
                product: item.product._id,
                productName: item.product.productName,
                quantity: item.quantity,
                price: item.product.productPrice
            })),
            totalAmount,
            shippingAddress,
            paymentMethod: paymentMethod || 'Cash on Delivery'
        });
        
        await order.save();
        
        // Add order to user
        await UserModel.findByIdAndUpdate(userId, {
            $push: { orders: order._id }
        });
        
        res.status(201).json(order);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to create order" });
    }
});

// Get user orders
app.get('/orders/user/:userId', async (req, res) => {
    try {
        const orders = await OrderModel.find({ user: req.params.userId })
            .sort({ orderDate: -1 }) // Newest first
            .populate('items.product');
        
        res.status(200).json(orders);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch orders" });
    }
});

// Get single order
app.get('/orders/:orderId', async (req, res) => {
    try {
        const order = await OrderModel.findById(req.params.orderId)
            .populate('items.product')
            .populate('user', 'name email phone');
        
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        
        res.status(200).json(order);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch order" });
    }
});

// Update order status (admin only)
app.put('/orders/:orderId/status', async (req, res) => {
    try {
        const { status } = req.body;
        const order = await OrderModel.findByIdAndUpdate(
            req.params.orderId,
            { status },
            { new: true }
        );
        
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        
        res.status(200).json(order);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to update order" });
    }
});
// PROFILE OPERATIONS

// Get user profile
app.get('/profile/:userId', async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch profile" });
    }
});

// Update profile
app.put('/profile/:userId', async (req, res) => {
    try {
        const user = await UserModel.findByIdAndUpdate(
            req.params.userId,
            req.body,
            { new: true }
        );
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to update profile" });
    }
});

app.listen(process.env.PORT || 3001, () => {
    console.log(`Server is running on port ${process.env.PORT || 3001}`);
});