import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    // Admin fields
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    restaurantName: '',
    phone: '',
    
    // Customer field
    customerName: ''
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    
    // Clear error when user starts typing
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: ''
      });
    }
  };

  const validateAdminForm = () => {
    const newErrors = {};

    if (isLogin) {
      // Login validation
      if (!formData.email) newErrors.email = 'Email is required';
      if (!formData.password) newErrors.password = 'Password is required';
    } else {
      // Signup validation
      if (!formData.username) newErrors.username = 'Username is required';
      if (!formData.email) newErrors.email = 'Email is required';
      if (!formData.password) newErrors.password = 'Password is required';
      if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
      if (!formData.restaurantName) newErrors.restaurantName = 'Restaurant name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateAdminForm()) {
      return;
    }

    setLoading(true);
    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';
      const payload = isLogin 
        ? { email: formData.email, password: formData.password }
        : {
            username: formData.username,
            email: formData.email,
            password: formData.password,
            restaurantName: formData.restaurantName,
            phone: formData.phone
          };

      const response = await axios.post(`http://localhost:5000${endpoint}`, payload);

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('admin', JSON.stringify(response.data.admin));
      
      alert(`✅ ${isLogin ? 'Login' : 'Signup'} successful!`);
      navigate('/admin');
    } catch (error) {
      const errorMessage = error.response?.data?.message || `${isLogin ? 'Login' : 'Signup'} failed`;
      alert(`❌ ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerProceed = (e) => {
    e.preventDefault();
    if (!formData.customerName.trim()) {
      alert('Please enter your name');
      return;
    }
    localStorage.setItem('customerName', formData.customerName);
    navigate('/tables');
  };

  const resetForm = () => {
    setFormData({
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      restaurantName: '',
      phone: '',
      customerName: ''
    });
    setErrors({});
  };

  const handleTabChange = (tabType) => {
    if (tabType === 'admin') {
      setIsAdmin(true);
      setIsLogin(true); // Default to login for admin
    } else {
      setIsAdmin(false);
    }
    resetForm();
  };

  const toggleAdminMode = () => {
    setIsLogin(!isLogin);
    resetForm();
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">🍽️ Food Heaven</h1>
        <p className="login-subtitle">Welcome to our Restaurant Management System</p>

        {/* Main Tabs - Customer vs Admin */}
        <div className="main-tabs">
          <button 
            className={`main-tab ${!isAdmin ? 'active' : ''}`}
            onClick={() => handleTabChange('customer')}
          >
            👥 Customer Order
          </button>
          <button 
            className={`main-tab ${isAdmin ? 'active' : ''}`}
            onClick={() => handleTabChange('admin')}
          >
            👨‍💼 Admin Portal
          </button>
        </div>

        {!isAdmin ? (
          // CUSTOMER ORDER FORM
          <form onSubmit={handleCustomerProceed} className="login-form">
            <div className="form-group">
              <label>Your Name *</label>
              <input
                type="text"
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                placeholder="Enter your name to continue"
                required
              />
            </div>

            <button 
              type="submit" 
              className="login-btn customer-proceed"
              disabled={loading}
            >
              {loading ? '🔄 Processing...' : '🍽️ Start Ordering'}
            </button>

            <div className="customer-info">
              <p>Enter your name and proceed to select table & order food</p>
            </div>
          </form>
        ) : (
          // ADMIN FORMS (Login/Signup)
          <div className="admin-forms">
            {/* Admin Sub-tabs */}
            <div className="admin-tabs">
              <button 
                className={`admin-tab ${isLogin ? 'active' : ''}`}
                onClick={toggleAdminMode}
              >
                🔐 Login
              </button>
              <button 
                className={`admin-tab ${!isLogin ? 'active' : ''}`}
                onClick={toggleAdminMode}
              >
                📝 Sign Up
              </button>
            </div>

            <form onSubmit={handleAdminSubmit} className="login-form">
              {!isLogin && (
                <div className="form-group">
                  <label>Username *</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Choose a username"
                    required
                  />
                  {errors.username && <span className="error">{errors.username}</span>}
                </div>
              )}

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />
                {errors.email && <span className="error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label>Password *</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                />
                {errors.password && <span className="error">{errors.password}</span>}
              </div>

              {!isLogin && (
                <>
                  <div className="form-group">
                    <label>Confirm Password *</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      required
                    />
                    {errors.confirmPassword && <span className="error">{errors.confirmPassword}</span>}
                  </div>

                  <div className="form-group">
                    <label>Restaurant Name *</label>
                    <input
                      type="text"
                      name="restaurantName"
                      value={formData.restaurantName}
                      onChange={handleChange}
                      placeholder="Enter your restaurant name"
                      required
                    />
                    {errors.restaurantName && <span className="error">{errors.restaurantName}</span>}
                  </div>

                  <div className="form-group">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number (optional)"
                    />
                  </div>
                </>
              )}

              <button 
                type="submit" 
                className={`login-btn ${isLogin ? 'admin-login' : 'admin-signup'}`}
                disabled={loading}
              >
                {loading ? '🔄 Processing...' : (
                  isLogin ? '🔐 Admin Login' : '📝 Create Admin Account'
                )}
              </button>

              {/* Demo Credentials */}
              {isLogin && (
                <div className="demo-credentials">
                  <p><strong>Demo Admin Account:</strong></p>
                  <p>Email: <code>admin@foodheaven.com</code></p>
                  <p>Password: <code>admin123</code></p>
                  <p className="demo-note">Or create your own admin account using Sign Up</p>
                </div>
              )}
            </form>
          </div>
        )}

        {/* Quick Actions */}
        <div className="quick-actions">
          <button 
            onClick={() => axios.post('http://localhost:5000/api/seed-data')}
            className="seed-data-btn"
          >
            🗃️ Create Sample Data
          </button>
          <p className="seed-note">Click this if it's your first time running the app</p>
        </div>
      </div>
    </div>
  );
};

export default Login;