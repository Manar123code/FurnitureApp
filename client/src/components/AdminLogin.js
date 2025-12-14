import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { adminLogin } from '../features/AdminSlice';
import { Container, Form, FormGroup, Input, Label, Button, Alert, Card } from 'reactstrap';
import { useNavigate } from 'react-router-dom';

function AdminLogin() {
    const [email, setEmail] = useState('admin@store.com');
    const [password, setPassword] = useState('admin123');
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    const { isAdminLogin, error, status } = useSelector((state) => state.admin);

    useEffect(() => {
        if (isAdminLogin) {
            navigate('/admin/dashboard');
        }
    }, [isAdminLogin, navigate]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!email || !password) {
            alert('Please enter both email and password');
            return;
        }
        
        dispatch(adminLogin({ email, password }));
    };

    return (
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
            <Card className="p-4 shadow-lg" style={{ width: '100%', maxWidth: '400px' }}>
                <h2 className="text-center mb-4">Admin Login</h2>
                
                {error && <Alert color="danger">{error}</Alert>}
                {status === 'loading' && <Alert color="info">Logging in...</Alert>}
                
                <Form onSubmit={handleSubmit}>
                    <FormGroup>
                        <Label for="email">Admin Email</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="admin@store.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </FormGroup>
                    
                    <FormGroup>
                        <Label for="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            placeholder="Enter admin password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </FormGroup>
                    
                    <Button color="primary" block className="mt-3" type="submit" disabled={status === 'loading'}>
                        {status === 'loading' ? 'Logging in...' : 'Login as Admin'}
                    </Button>
                    
                    <div className="text-center mt-3">
                        <small className="text-muted">
                            Default credentials: admin@store.com / admin123
                        </small>
                    </div>
                </Form>
            </Card>
        </Container>
    );
}

export default AdminLogin;