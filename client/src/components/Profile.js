import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Container, Card, CardBody, Form, FormGroup, Label, Input, Button, Alert, Row, Col } from 'reactstrap';
import axios from 'axios';
import { Link } from 'react-router-dom';

function Profile() {
    const { user, isLogin, token } = useSelector((state) => state.users);
    const navigate = useNavigate();
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: ''
    });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (!isLogin) {
            navigate('/login');
            return;
        }

        // Fetch user data
        const fetchUserData = async () => {
            try {
                const response = await axios.get(
                    `${process.env.REACT_APP_SERVER_URL || 'http://localhost:3001'}/profile/${user._id}`,
                    {
                        headers: { 'Authorization': `Bearer ${token}` }
                    }
                );
                setFormData({
                    name: response.data.name || '',
                    email: response.data.email || '',
                    phone: response.data.phone || '',
                    address: response.data.address || ''
                });
            } catch (err) {
                console.error('Failed to fetch profile:', err);
            }
        };

        if (user?._id) {
            fetchUserData();
        }
    }, [isLogin, navigate, user, token]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        try {
            const response = await axios.put(
                `${process.env.REACT_APP_SERVER_URL || 'http://localhost:3001'}/profile/${user._id}`,
                formData,
                {
                    headers: { 'Authorization': `Bearer ${token}` }
                }
            );
            setMessage('Profile updated successfully!');
            setEditMode(false);
            // Update localStorage
            localStorage.setItem('user', JSON.stringify(response.data));
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update profile');
        }
    };

    if (!isLogin) {
        return null;
    }

    return (
        <Container fluid className="mt-4">
            <h2 className="mb-4">My Profile</h2>
            
            {message && <Alert color="success">{message}</Alert>}
            {error && <Alert color="danger">{error}</Alert>}
            
            <Row>
                <Col md="8">
                    <Card className="shadow-sm">
                        <CardBody>
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h4>Personal Information</h4>
                                <Button 
                                    color={editMode ? "secondary" : "primary"}
                                    onClick={() => setEditMode(!editMode)}
                                >
                                    {editMode ? 'Cancel' : 'Edit Profile'}
                                </Button>
                            </div>
                            
                            <Form onSubmit={handleSubmit}>
                                <FormGroup>
                                    <Label for="name">Name</Label>
                                    <Input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        disabled={!editMode}
                                    />
                                </FormGroup>
                                
                                <FormGroup>
                                    <Label for="email">Email</Label>
                                    <Input
                                        type="email"
                                        id="email"
                                        name="email"
                                        value={formData.email}
                                        disabled // Email should not be editable
                                        className="bg-light"
                                    />
                                </FormGroup>
                                
                                <FormGroup>
                                    <Label for="phone">Phone</Label>
                                    <Input
                                        type="tel"
                                        id="phone"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        disabled={!editMode}
                                    />
                                </FormGroup>
                                
                                <FormGroup>
                                    <Label for="address">Address</Label>
                                    <Input
                                        type="textarea"
                                        id="address"
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        disabled={!editMode}
                                        rows={3}
                                    />
                                </FormGroup>
                                
                                {editMode && (
                                    <div className="mt-4">
                                        <Button color="success" type="submit" className="me-2">
                                            Save Changes
                                        </Button>
                                        <Button color="secondary" onClick={() => setEditMode(false)}>
                                            Cancel
                                        </Button>
                                    </div>
                                )}
                            </Form>
                        </CardBody>
                    </Card>
                </Col>
                
                <Col md="4">
                    <Card className="shadow-sm">
                        <CardBody>
                            <h4>Account Information</h4>
                            <div className="mt-3">
                                <p><strong>Member Since:</strong> {new Date(user?.createdAt).toLocaleDateString()}</p>
                                <p><strong>Status:</strong> <span className="text-success">Active</span></p>
                                <Button color="warning" block className="mt-3">
                                    Change Password
                                </Button>
                                <Button color="info" block className="mt-2" tag={Link} to="/order-history">
                                    View Order History
                                </Button>
                            </div>
                        </CardBody>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}

export default Profile;