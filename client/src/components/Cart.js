import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { removeFromCart, updateQuantity, clearCart } from '../features/CartSlice';
import { Container, Row, Col, Card, Button, Table, Alert, Input } from 'reactstrap';
import { useNavigate } from 'react-router-dom';
import { createOrder } from '../features/OrderSlice';

function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items } = useSelector((state) => state.cart);
  const { isLogin, user } = useSelector((state) => state.users);

  const handleQuantityChange = (productId, change) => {
    const item = items.find(item => item.product?._id === productId);
    if (item) {
      const newQuantity = item.quantity + change;
      if (newQuantity > 0) {
        dispatch(updateQuantity({ productId, quantity: newQuantity }));
      } else {
        dispatch(removeFromCart(productId));
      }
    }
  };

  const handleCheckout = async () => {
    if (!isLogin) {
        navigate('/login');
        return;
    }
    
    if (items.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const orderData = {
        userId: user._id,
        items: items,
        totalAmount: calculateTotal() + 10, // Including shipping
        shippingAddress: user.address || 'Please update your address in profile',
        paymentMethod: 'Cash on Delivery'
    };
    
    try {
        await dispatch(createOrder(orderData)).unwrap();
        alert('Order placed successfully!');
        dispatch(clearCart());
        navigate('/profile');
    } catch (error) {
        alert(`Failed to place order: ${error}`);
    }
};

  const calculateTotal = () => {
    return items.reduce((total, item) => {
      return total + (item.product?.productPrice || 0) * item.quantity;
    }, 0);
  };

  if (!isLogin) {
    return (
      <Container className="mt-5 text-center">
        <Alert color="warning">
          Please login to view your cart
        </Alert>
        <Button color="primary" onClick={() => navigate('/login')}>
          Go to Login
        </Button>
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container className="mt-5 text-center">
        <Alert color="info">
          <h4>🛒 Your cart is empty</h4>
          <p>Add some furniture to your cart!</p>
          <Button color="primary" onClick={() => navigate('/')}>
            Continue Shopping
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4">
      <h2 className="mb-4">Shopping Cart</h2>
      
      <Row>
        <Col md="8">
          <Card className="p-3 shadow-sm">
            <Table responsive>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Total</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={index}>
                    <td>
                      <div className="d-flex align-items-center">
                        <img
                          src={item.product?.productImage || 'https://via.placeholder.com/80x60'}
                          alt={item.product?.productName}
                          style={{ width: '80px', height: '60px', objectFit: 'cover', marginRight: '15px' }}
                        />
                        <div>
                          <h6 className="mb-0">{item.product?.productName}</h6>
                          <small className="text-muted">{item.product?.productCategory}</small>
                        </div>
                      </div>
                    </td>
                    <td>${item.product?.productPrice || 0}</td>
                    <td>
                      <div className="d-flex align-items-center">
                        <Button
                          color="outline-secondary"
                          size="sm"
                          onClick={() => handleQuantityChange(item.product._id, -1)}
                        >
                          -
                        </Button>
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => dispatch(updateQuantity({ 
                            productId: item.product._id, 
                            quantity: parseInt(e.target.value) || 1 
                          }))}
                          style={{ width: '70px', margin: '0 10px', textAlign: 'center' }}
                          min="1"
                        />
                        <Button
                          color="outline-secondary"
                          size="sm"
                          onClick={() => handleQuantityChange(item.product._id, 1)}
                        >
                          +
                        </Button>
                      </div>
                    </td>
                    <td>${((item.product?.productPrice || 0) * item.quantity).toFixed(2)}</td>
                    <td>
                      <Button
                        color="danger"
                        size="sm"
                        onClick={() => dispatch(removeFromCart(item.product._id))}
                      >
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <div className="d-flex justify-content-end mt-3">
              <Button color="secondary" onClick={() => dispatch(clearCart())}>
                Clear Cart
              </Button>
            </div>
          </Card>
        </Col>
        
        <Col md="4">
          <Card className="p-3 shadow-sm">
            <h4 className="mb-3">Order Summary</h4>
            <div className="d-flex justify-content-between mb-2">
              <span>Subtotal:</span>
              <span>${calculateTotal().toFixed(2)}</span>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span>Shipping:</span>
              <span>$10.00</span>
            </div>
            <div className="d-flex justify-content-between mb-3" style={{ borderTop: '1px solid #ddd', paddingTop: '10px' }}>
              <strong>Total:</strong>
              <strong>${(calculateTotal() + 10).toFixed(2)}</strong>
            </div>
            <Button color="success" size="lg" block onClick={handleCheckout}>
              Proceed to Checkout
            </Button>
            <div className="mt-3 text-center">
              <small className="text-muted">Free shipping on orders over $500</small>
            </div>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Cart;