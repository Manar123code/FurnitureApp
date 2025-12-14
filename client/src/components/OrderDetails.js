import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchOrderById } from '../features/OrderSlice';
import { Container, Card, Row, Col, Table, Badge, Alert, Button } from 'reactstrap';

function OrderDetails() {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { currentOrder, status, error } = useSelector((state) => state.orders);
    const { user } = useSelector((state) => state.users);

    useEffect(() => {
        if (orderId) {
            dispatch(fetchOrderById(orderId));
        }
    }, [dispatch, orderId]);

    const getStatusColor = (status) => {
        switch(status) {
            case 'pending': return 'warning';
            case 'processing': return 'info';
            case 'shipped': return 'primary';
            case 'delivered': return 'success';
            case 'cancelled': return 'danger';
            default: return 'secondary';
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (status === 'loading') {
        return (
            <Container className="mt-4">
                <Alert color="info">Loading order details...</Alert>
            </Container>
        );
    }

    if (error || !currentOrder) {
        return (
            <Container className="mt-4">
                <Alert color="danger">
                    {error || 'Order not found'}
                </Alert>
                <Button color="primary" onClick={() => navigate('/profile')}>
                    Back to Profile
                </Button>
            </Container>
        );
    }

    return (
        <Container fluid className="mt-4">
            <Button color="link" onClick={() => navigate(-1)} className="mb-3">
                ← Back
            </Button>
            
            <h2 className="mb-4">Order Details</h2>
            
            <Row>
                <Col md="8">
                    <Card className="p-3 shadow-sm mb-4">
                        <h4>Order Items</h4>
                        <Table responsive>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Price</th>
                                    <th>Quantity</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentOrder.items.map((item, index) => (
                                    <tr key={index}>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                {item.product?.productImage && (
                                                    <img
                                                        src={item.product.productImage}
                                                        alt={item.productName}
                                                        style={{ width: '50px', height: '50px', objectFit: 'cover', marginRight: '10px' }}
                                                    />
                                                )}
                                                <div>
                                                    <strong>{item.productName}</strong>
                                                    <div className="small text-muted">
                                                        {item.product?.productCategory}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>${item.price.toFixed(2)}</td>
                                        <td>{item.quantity}</td>
                                        <td>${(item.price * item.quantity).toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </Card>
                </Col>
                
                <Col md="4">
                    <Card className="p-3 shadow-sm mb-4">
                        <h4>Order Summary</h4>
                        <div className="mb-3">
                            <div className="d-flex justify-content-between mb-2">
                                <span>Order ID:</span>
                                <small className="text-muted">
                                    #{currentOrder._id.toString().slice(-8).toUpperCase()}
                                </small>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span>Order Date:</span>
                                <span>{formatDate(currentOrder.orderDate)}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span>Status:</span>
                                <Badge color={getStatusColor(currentOrder.status)}>
                                    {currentOrder.status.toUpperCase()}
                                </Badge>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span>Payment Method:</span>
                                <span>{currentOrder.paymentMethod}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span>Payment Status:</span>
                                <Badge color={currentOrder.paymentStatus === 'completed' ? 'success' : 'warning'}>
                                    {currentOrder.paymentStatus.toUpperCase()}
                                </Badge>
                            </div>
                        </div>
                        
                        <div style={{ borderTop: '1px solid #ddd', paddingTop: '15px' }}>
                            <div className="d-flex justify-content-between mb-2">
                                <span>Subtotal:</span>
                                <span>${(currentOrder.totalAmount - 10).toFixed(2)}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span>Shipping:</span>
                                <span>$10.00</span>
                            </div>
                            <div className="d-flex justify-content-between mb-3" style={{ borderTop: '1px solid #ddd', paddingTop: '10px' }}>
                                <strong>Total Amount:</strong>
                                <strong>${currentOrder.totalAmount.toFixed(2)}</strong>
                            </div>
                        </div>
                    </Card>
                    
                    <Card className="p-3 shadow-sm">
                        <h4>Shipping Information</h4>
                        <div className="mb-2">
                            <strong>Shipping Address:</strong>
                            <p className="mt-1">{currentOrder.shippingAddress}</p>
                        </div>
                        {user && (
                            <div>
                                <strong>Contact Information:</strong>
                                <p className="mb-1 mt-1">Name: {user.name}</p>
                                <p className="mb-1">Email: {user.email}</p>
                                <p className="mb-0">Phone: {user.phone}</p>
                            </div>
                        )}
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}

export default OrderDetails;