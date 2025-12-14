import React from 'react';
import { Nav, NavItem, NavLink } from 'reactstrap';
//import logo from '../Images/logo.png';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../features/UserSlice';

function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLogin, user } = useSelector((state) => state.users);
  const { items } = useSelector((state) => state.cart);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/');
  };

  return (
    <Nav className="px-3 py-2 shadow-sm" style={{ backgroundColor: '#504a6bff' }}>
      <NavItem>
        <NavLink href="/" className="text-white">
          <img src='https://img.freepik.com/premium-vector/furniture-logo-template-design_567288-463.jpg?w=2000' height={50} alt='logo' className="me-2" />
          <strong>Furniture Store</strong>
        </NavLink>
      </NavItem>
      
      <NavItem className="ms-auto">
        <NavLink href="/" className="text-white">
          Home
        </NavLink>
      </NavItem>
      
      {!isLogin ? (
        <>
          <NavItem>
            <NavLink href="/register" className="text-white">
              Register
            </NavLink>
          </NavItem>
          <NavItem>
            <NavLink href="/login" className="text-white">
              Login
            </NavLink>
          </NavItem>
        </>
      ) : (
        <>
          <NavItem>
            <NavLink href="/cart" className="text-white position-relative">
              🛒 Cart
              {items.length > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  {items.length}
                </span>
              )}
            </NavLink>
          </NavItem>
          <NavItem>
            <NavLink href="/profile" className="text-white">
              👤 {user?.name || 'Profile'}
            </NavLink>
          </NavItem>
          <NavItem>
            <NavLink 
              onClick={handleLogout} 
              className="text-white"
              style={{ cursor: 'pointer' }}
            >
              Logout
            </NavLink>
          </NavItem>
          {!isLogin && (
    <NavItem>
        <NavLink href="/admin/login" className="text-warning">
            🔧 Admin
        </NavLink>
    </NavItem>
)}
        </>
      )}
    </Nav>
  );
}

export default Header;