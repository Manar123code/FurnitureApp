import React, { useEffect } from 'react';
import './App.css';
import Register from './components/Register';
import Header from './components/Header';  
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import Home from './components/Home';
import Login from './components/Login';
import { Container, Row } from 'reactstrap';
import Profile from './components/Profile';
import Cart from './components/Cart';
import { useSelector, useDispatch } from 'react-redux';
import { resetCart } from './features/CartSlice';
import OrderHistory from './components/OrderHistory';
import OrderDetails from './components/OrderDetails';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
function App() {
  const dispatch = useDispatch();
  const { isLogin } = useSelector((state) => state.users);

  // Clear cart when user logs out
  useEffect(() => {
    if (!isLogin) {
      dispatch(resetCart());
    }
  }, [isLogin, dispatch]);

  return (
    <Container fluid>
      <Router>
        <Row>
          <Header />
        </Row>
        <Row className="main" style={{ minHeight: '80vh' }}>
          <Routes>
            <Route path="/" element={<Home />}></Route>
            <Route path="/cart" element={<Cart />}></Route>
            <Route path="/profile" element={
              isLogin ? <Profile /> : <Navigate to="/login" />
            }></Route>
            <Route path="/register" element={
              !isLogin ? <Register /> : <Navigate to="/" />
            }></Route>
            <Route path="/login" element={
              !isLogin ? <Login /> : <Navigate to="/" />
            }></Route>
            <Route path="/order-history" element={
                isLogin ? <OrderHistory /> : <Navigate to="/login" /> }></Route>
<Route path="/order/:orderId" element={isLogin ? <OrderDetails /> : <Navigate to="/login" />}></Route>
<Route path="/admin/login" element={<AdminLogin />}></Route>
<Route path="/admin/dashboard" element={<AdminDashboard />}></Route>
          </Routes>
        </Row>
        <Row className="bg-dark text-white p-3 mt-4">
          <div className="text-center">
            <p className="mb-0">© 2024 Furniture Store. All rights reserved.</p>
          </div>
        </Row>
      </Router>
    </Container>
  );
}

export default App;