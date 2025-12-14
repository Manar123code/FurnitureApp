import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchUserOrders } from '../features/OrderSlice';
import { Container, Table, Card, Badge, Alert, Button } from 'reactstrap';
import { useNavigate } from 'react-router-dom';

function OrderHistory() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.users);
    const { orders, status, error } = useSelector((state) => state.orders);

    useEffect(() => {
        if (user?._id) {
            dispatch(fetchUserOrders(user._id));
        }
    }, [dispatch, user]);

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
                <Alert color="info">Loading order history...</Alert>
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

    if (orders.length === 0) {
        return (
            <Container className="mt-5 text-center">
                <Card className="p-5 shadow-sm">
                    <h4>📦 No Orders Yet</h4>
                    <p className="text-muted">You haven't placed any orders yet.</p>
                    <Button color="primary" onClick={() => navigate('/')}>
                        Start Shopping
                    </Button>
                </Card>
            </Container>
        );
    }

    return (
        <Container fluid className="mt-4">
            <h2 className="mb-4">Order History</h2>
            
            <Card className="p-3 shadow-sm">
                <Table responsive hover>
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Date</th>
                            <th>Items</th>
                            <th>Total Amount</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((order) => (
                            <tr key={order._id}>
                                <td>
                                    <small className="text-muted">
                                        #{order._id.toString().slice(-8).toUpperCase()}
                                    </small>
                                </td>
                                <td>{formatDate(order.orderDate)}</td>
                                <td>
                                    {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                                    <div className="small text-muted">
                                        {order.items[0]?.productName}
                                        {order.items.length > 1 && ` + ${order.items.length - 1} more`}
                                    </div>
                                </td>
                                <td>
                                    <strong>${order.totalAmount.toFixed(2)}</strong>
                                </td>
                                <td>
                                    <Badge color={getStatusColor(order.status)}>
                                        {order.status.toUpperCase()}
                                    </Badge>
                                </td>
                                <td>
                                    <Button 
                                        color="outline-primary" 
                                        size="sm"
                                        onClick={() => navigate(`/order/${order._id}`)}
                                    >
                                        View Details
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </Card>
            
            <div className="mt-3 text-center">
                <small className="text-muted">
                    Showing {orders.length} order{orders.length !== 1 ? 's' : ''}
                </small>
            </div>
        </Container>
    );
}

export default OrderHistory;