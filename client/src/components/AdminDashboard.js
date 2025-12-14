import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminProducts, deleteProduct, addProduct, adminLogout } from '../features/AdminSlice';
import { Container, Row, Col, Card, Table, Button, Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Input, Label, Alert, Badge } from 'reactstrap';
import { useNavigate } from 'react-router-dom';

function AdminDashboard() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { admin, isAdminLogin, products, status, error, message } = useSelector((state) => state.admin);
    
    const [modal, setModal] = useState(false);
    const [deleteModal, setDeleteModal] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);
    
    // New product form state
    const [newProduct, setNewProduct] = useState({
        productName: '',
        productPrice: '',
        productQuantity: '',
        productDescription: '',
        productImage: '',
        productCategory: 'Sofas',
        email: 'admin@store.com'
    });

    useEffect(() => {
        if (!isAdminLogin) {
            navigate('/admin/login');
        } else {
            dispatch(fetchAdminProducts());
        }
    }, [dispatch, isAdminLogin, navigate]);

    const handleLogout = () => {
        dispatch(adminLogout());
        navigate('/');
    };

    const handleDeleteClick = (product) => {
        setProductToDelete(product);
        setDeleteModal(true);
    };

    const handleConfirmDelete = () => {
        if (productToDelete) {
            dispatch(deleteProduct(productToDelete._id));
        }
        setDeleteModal(false);
        setProductToDelete(null);
    };

    const handleAddProduct = (e) => {
        e.preventDefault();
        const productData = {
            ...newProduct,
            productPrice: parseFloat(newProduct.productPrice),
            productQuantity: parseInt(newProduct.productQuantity),
            likes: { count: 0, users: [] }
        };
        
        dispatch(addProduct(productData));
        setModal(false);
        setNewProduct({
            productName: '',
            productPrice: '',
            productQuantity: '',
            productDescription: '',
            productImage: '',
            productCategory: 'Sofas',
            email: 'admin@store.com'
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setNewProduct(prev => ({
            ...prev,
            [name]: value
        }));
    };

    if (!isAdminLogin) {
        return null;
    }

    return (
        <Container fluid className="mt-3">
            {/* Header */}
            <Row className="mb-4">
                <Col>
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h2>Admin Dashboard</h2>
                            <p className="text-muted mb-0">
                                Welcome, <strong>{admin?.email}</strong>
                            </p>
                        </div>
                        <div>
                            <Button color="primary" className="me-2" onClick={() => setModal(true)}>
                                + Add New Product
                            </Button>
                            <Button color="secondary" onClick={() => navigate('/')}>
                                View Store
                            </Button>
                            <Button color="danger" className="ms-2" onClick={handleLogout}>
                                Logout
                            </Button>
                        </div>
                    </div>
                </Col>
            </Row>

            {/* Messages */}
            {message && (
                <Row className="mb-3">
                    <Col>
                        <Alert color="success" className="py-2">
                            {message}
                        </Alert>
                    </Col>
                </Row>
            )}
            
            {error && (
                <Row className="mb-3">
                    <Col>
                        <Alert color="danger" className="py-2">
                            Error: {error}
                        </Alert>
                    </Col>
                </Row>
            )}

            {/* Products Table */}
            <Row>
                <Col>
                    <Card className="p-3 shadow-sm">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h4>Products Management</h4>
                            <Badge color="info">
                                Total Products: {products.length}
                            </Badge>
                        </div>
                        
                        {status === 'loading' ? (
                            <Alert color="info">Loading products...</Alert>
                        ) : products.length === 0 ? (
                            <Alert color="warning">No products found. Add your first product!</Alert>
                        ) : (
                            <Table responsive hover>
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Image</th>
                                        <th>Product Name</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Stock</th>
                                        <th>Likes</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map((product, index) => (
                                        <tr key={product._id}>
                                            <td>{index + 1}</td>
                                            <td>
                                                <img 
                                                    src={product.productImage} 
                                                    alt={product.productName}
                                                    style={{ width: '50px', height: '40px', objectFit: 'cover', borderRadius: '4px' }}
                                                />
                                            </td>
                                            <td>
                                                <strong>{product.productName}</strong>
                                                <div className="small text-muted">
                                                    {product.productDescription.substring(0, 50)}...
                                                </div>
                                            </td>
                                            <td>
                                                <Badge color="primary">
                                                    {product.productCategory}
                                                </Badge>
                                            </td>
                                            <td>${product.productPrice}</td>
                                            <td>
                                                <Badge color={product.productQuantity > 5 ? 'success' : 'warning'}>
                                                    {product.productQuantity} in stock
                                                </Badge>
                                            </td>
                                            <td>
                                                <Badge color="secondary">
                                                    ❤️ {product.likes?.count || 0}
                                                </Badge>
                                            </td>
                                            <td>
                                                <Button 
                                                    color="info" 
                                                    size="sm" 
                                                    className="me-2"
                                                    onClick={() => navigate(`/product/edit/${product._id}`)}
                                                >
                                                    Edit
                                                </Button>
                                                <Button 
                                                    color="danger" 
                                                    size="sm"
                                                    onClick={() => handleDeleteClick(product)}
                                                >
                                                    Delete
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        )}
                    </Card>
                </Col>
            </Row>

            {/* Add Product Modal */}
            <Modal isOpen={modal} toggle={() => setModal(!modal)} size="lg">
                <ModalHeader toggle={() => setModal(false)}>Add New Product</ModalHeader>
                <Form onSubmit={handleAddProduct}>
                    <ModalBody>
                        <Row>
                            <Col md="6">
                                <FormGroup>
                                    <Label for="productName">Product Name *</Label>
                                    <Input
                                        id="productName"
                                        name="productName"
                                        type="text"
                                        value={newProduct.productName}
                                        onChange={handleChange}
                                        required
                                    />
                                </FormGroup>
                            </Col>
                            <Col md="6">
                                <FormGroup>
                                    <Label for="productCategory">Category *</Label>
                                    <Input
                                        id="productCategory"
                                        name="productCategory"
                                        type="select"
                                        value={newProduct.productCategory}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="Sofas">Sofas</option>
                                        <option value="Chairs">Chairs</option>
                                        <option value="Tables">Tables</option>
                                        <option value="Beds">Beds</option>
                                        <option value="Storage">Storage</option>
                                        <option value="Other">Other</option>
                                    </Input>
                                </FormGroup>
                            </Col>
                        </Row>
                        
                        <Row>
                            <Col md="6">
                                <FormGroup>
                                    <Label for="productPrice">Price ($) *</Label>
                                    <Input
                                        id="productPrice"
                                        name="productPrice"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={newProduct.productPrice}
                                        onChange={handleChange}
                                        required
                                    />
                                </FormGroup>
                            </Col>
                            <Col md="6">
                                <FormGroup>
                                    <Label for="productQuantity">Stock Quantity *</Label>
                                    <Input
                                        id="productQuantity"
                                        name="productQuantity"
                                        type="number"
                                        min="0"
                                        value={newProduct.productQuantity}
                                        onChange={handleChange}
                                        required
                                    />
                                </FormGroup>
                            </Col>
                        </Row>
                        
                        <FormGroup>
                            <Label for="productDescription">Description *</Label>
                            <Input
                                id="productDescription"
                                name="productDescription"
                                type="textarea"
                                rows="3"
                                value={newProduct.productDescription}
                                onChange={handleChange}
                                required
                            />
                        </FormGroup>
                        
                        <FormGroup>
                            <Label for="productImage">Image URL *</Label>
                            <Input
                                id="productImage"
                                name="productImage"
                                type="text"
                                placeholder="https://images.unsplash.com/photo-..."
                                value={newProduct.productImage}
                                onChange={handleChange}
                                required
                            />
                            <small className="text-muted">
                                Use Unsplash URLs for best results
                            </small>
                        </FormGroup>
                    </ModalBody>
                    <ModalFooter>
                        <Button color="secondary" onClick={() => setModal(false)}>
                            Cancel
                        </Button>
                        <Button color="primary" type="submit">
                            Add Product
                        </Button>
                    </ModalFooter>
                </Form>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal isOpen={deleteModal} toggle={() => setDeleteModal(!deleteModal)}>
                <ModalHeader toggle={() => setDeleteModal(false)}>Confirm Delete</ModalHeader>
                <ModalBody>
                    {productToDelete && (
                        <>
                            <p>Are you sure you want to delete this product?</p>
                            <div className="alert alert-warning">
                                <strong>{productToDelete.productName}</strong>
                                <div className="small">Price: ${productToDelete.productPrice}</div>
                                <div className="small">Category: {productToDelete.productCategory}</div>
                            </div>
                            <p className="text-danger">
                                <small>This action cannot be undone!</small>
                            </p>
                        </>
                    )}
                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" onClick={() => setDeleteModal(false)}>
                        Cancel
                    </Button>
                    <Button color="danger" onClick={handleConfirmDelete}>
                        Delete Product
                    </Button>
                </ModalFooter>
            </Modal>
        </Container>
    );
}

export default AdminDashboard;