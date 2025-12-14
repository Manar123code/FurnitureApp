import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Container, Form, FormGroup, Input, Label, Alert } from 'reactstrap';
import { userLogin } from '../features/UserSlice';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { isLogin, error, status } = useSelector((state) => state.users);

  useEffect(() => {
    if (isLogin) {
      navigate('/');
    }
  }, [isLogin, navigate]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email || !password) {
      alert('Please enter both email and password');
      return;
    }
    
    const userData = { email, password };
    dispatch(userLogin(userData));
  };

  return (
    <Container className="mt-5" style={{ maxWidth: "500px" }}>
      
      <h2 className="mb-4 text-center">Login</h2>
      
      {error && <Alert color="danger">{error}</Alert>}
      {status === 'loading' && <Alert color="info">Logging in...</Alert>}
      
      <Form onSubmit={handleLogin} className="p-4 border rounded shadow-sm bg-white">
        
        <FormGroup>
          <Label for="email">Email</Label>
          <Input
          data-testid='e1'
            id="email"
            name="email"
            placeholder="Enter your email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </FormGroup>
        
        <FormGroup>
          <Label for="password">Password</Label>
          <Input
            data-testid='e2'
            id="password"
            name="password"
            placeholder="Enter your password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </FormGroup>
        
        <Button data-testid='e3' color="primary" block className="mt-3" type="submit" disabled={status === 'loading'}>
          {status === 'loading' ? 'Logging in...' : 'Login'}
        </Button>
        
        <div className="text-center mt-3">
          <small>Don't have an account? <a href="/register">Register here</a></small>
        </div>
      </Form>
    </Container>
  );
}

export default Login;