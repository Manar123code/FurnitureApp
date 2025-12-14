import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchProducts } from '../features/ProductSlice';
import { addToCart } from '../features/CartSlice';
import { Card, CardBody, CardTitle, CardText, Button, Container, Row, Col, Alert } from 'reactstrap';
import { FaShoppingCart, FaHeart } from 'react-icons/fa';

function Home() {
    const dispatch = useDispatch();
    const { products, status, error } = useSelector((state) => state.products);
    const { isLogin } = useSelector((state) => state.users);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [categories] = useState(['All', 'Sofas', 'Chairs', 'Tables', 'Beds', 'Storage']);

    useEffect(() => {
        dispatch(fetchProducts());
    }, [dispatch]);

    const handleAddToCart = (product) => {
        if (!isLogin) {
            alert('Please login to add items to cart');
            return;
        }
        dispatch(addToCart({ product, quantity: 1 }));
    };

    const filteredProducts = selectedCategory === 'All' 
        ? products 
        : products.filter(product => product.productCategory === selectedCategory);

    if (status === 'loading') {
        return (
            <Container className="mt-4">
                <Alert color="info">Loading products...</Alert>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="mt-4">
                <Alert color="danger">Error: {error}</Alert>
            </Container>
        );
    }

    return (
        <Container fluid>
            {/* Banner */}
            <div className="banner text-center p-5 mb-4" style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                borderRadius: '10px'
            }}>
                <h1>Welcome to Furniture Store</h1>
                <p className="lead">Find the perfect furniture for your home</p>
            </div>

            {/* Categories */}
            <div className="categories mb-4">
                <h3>Shop by Category</h3>
                <div className="d-flex flex-wrap gap-2">
                    {categories.map(category => (
                        <Button
                            key={category}
                            color={selectedCategory === category ? 'primary' : 'secondary'}
                            onClick={() => setSelectedCategory(category)}
                            className="rounded-pill"
                        >
                            {category}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Products */}
            <h2 className="mb-4">{selectedCategory} Products</h2>
            {filteredProducts.length === 0 ? (
                <Alert color="warning">No products found in this category.</Alert>
            ) : (
                <Row>
                    {filteredProducts.map(product => (
                        <Col md="4" lg="3" key={product._id} className="mb-4">
                            <Card className="h-100 shadow-sm">
                                <div style={{ height: '200px', overflow: 'hidden' }}>
                                    <img
                                        src={product.productImage || 'https://via.placeholder.com/300'}
                                        alt={product.productName}
                                        className="card-img-top"
                                        style={{ height: '100%', width: '100%', objectFit: 'cover' }}
                                    />
                                </div>
                                <CardBody className="d-flex flex-column">
                                    <CardTitle tag="h5">{product.productName}</CardTitle>
                                    <CardText className="text-muted small">
                                        {product.productDescription?.substring(0, 100)}...
                                    </CardText>
                                    <div className="mt-auto">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <span className="h5 text-primary">
                                                ${product.productPrice}
                                            </span>
                                            <small className="text-muted">
                                                Stock: {product.productQuantity}
                                            </small>
                                        </div>
                                        <div className="d-flex gap-2">
                                            <Button
                                                color="primary"
                                                className="flex-grow-1"
                                                onClick={() => handleAddToCart(product)}
                                            >
                                                <FaShoppingCart className="me-2" />
                                                Add to Cart
                                            </Button>
                                            <Button color="outline-danger">
                                                <FaHeart />
                                            </Button>
                                        </div>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}
        </Container>
    );
}

export default Home;