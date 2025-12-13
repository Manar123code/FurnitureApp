import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema({
    productName: {
        type: String,
        required: true,
    },
    productPrice: {
        type: Number,
        required: true,
    },
    productQuantity: {
        type: Number,
        required: true,
    },
    productDescription: { // Fixed spelling
        type: String,
        required: true,
    },
    productImage: {
        type: String,
        required: true,
    },
    productCategory: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    likes: {
        count: { type: Number, default: 0 },
        users: { type: [String], default: [] }
    }
}, {
    timestamps: true
});

const ProductModel = mongoose.model("Product", ProductSchema); // Changed to singular "Product"
export default ProductModel;