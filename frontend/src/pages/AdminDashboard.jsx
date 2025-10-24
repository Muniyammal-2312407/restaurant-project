import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [activeTab, setActiveTab] = useState('orders');
  const [showMenuForm, setShowMenuForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [adminInfo, setAdminInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [menuForm, setMenuForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Appetizers',
    preparationTime: '',
    isAvailable: true
  });

  // Check if user is logged in and get admin info
  useEffect(() => {
    const token = localStorage.getItem('token');
    const adminData = localStorage.getItem('admin');
    
    if (!token || !adminData) {
      navigate('/login');
      return;
    }
    
    setAdminInfo(JSON.parse(adminData));
    fetchOrders();
    fetchMenuItems();
  }, [navigate]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  };

  const fetchMenuItems = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/menu', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMenuItems(response.data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `http://localhost:5000/api/admin/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchOrders(); // Refresh orders
      alert(`✅ Order status updated to ${newStatus}`);
    } catch (error) {
      console.error('Error updating order:', error);
      alert('❌ Failed to update order status');
    }
  };

  const deleteOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to delete this order? This action cannot be undone.')) {
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/admin/orders/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchOrders();
      alert('✅ Order deleted successfully!');
    } catch (error) {
      alert('❌ ' + (error.response?.data?.message || 'Failed to delete order'));
    }
  };

  const handleMenuSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      const formData = {
        ...menuForm,
        price: Number(menuForm.price),
        preparationTime: menuForm.preparationTime ? Number(menuForm.preparationTime) : undefined
      };

      if (editingItem) {
        await axios.put(`http://localhost:5000/api/admin/menu/${editingItem._id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('✅ Menu item updated successfully!');
      } else {
        await axios.post('http://localhost:5000/api/admin/menu', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('✅ Menu item added successfully!');
      }

      setShowMenuForm(false);
      setEditingItem(null);
      setMenuForm({
        name: '',
        description: '',
        price: '',
        category: 'Appetizers',
        preparationTime: '',
        isAvailable: true
      });
      fetchMenuItems();
    } catch (error) {
      alert('❌ Error saving menu item: ' + (error.response?.data?.message || 'Please try again'));
    } finally {
      setLoading(false);
    }
  };

  const editMenuItem = (item) => {
    setEditingItem(item);
    setMenuForm({
      name: item.name,
      description: item.description || '',
      price: item.price.toString(),
      category: item.category,
      preparationTime: item.preparationTime?.toString() || '',
      isAvailable: item.isAvailable
    });
    setShowMenuForm(true);
  };

  const deleteMenuItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) {
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/admin/menu/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('✅ Menu item deleted successfully!');
      fetchMenuItems();
    } catch (error) {
      alert('❌ Error deleting menu item');
    }
  };

  const createSampleData = async () => {
    try {
      await axios.post('http://localhost:5000/api/seed-data');
      alert('✅ Sample data created successfully!\n\nDemo Admin Account:\nEmail: admin@foodheaven.com\nPassword: admin123');
      fetchOrders();
      fetchMenuItems();
      
      // Update admin info if using demo account
      const adminData = localStorage.getItem('admin');
      if (adminData) {
        setAdminInfo(JSON.parse(adminData));
      }
    } catch (error) {
      console.error('Error creating sample data:', error);
      alert('❌ Failed to create sample data');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
    navigate('/login');
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'status-pending',
      preparing: 'status-preparing',
      ready: 'status-ready',
      completed: 'status-completed',
      cancelled: 'status-cancelled'
    };
    return colors[status] || 'status-pending';
  };

  const getStatusText = (status) => {
    const statusMap = {
      pending: '⏳ Pending',
      preparing: '👨‍🍳 Preparing',
      ready: '✅ Ready',
      completed: '📦 Completed',
      cancelled: '❌ Cancelled'
    };
    return statusMap[status] || status;
  };

  const getPaymentStatusColor = (status) => {
    const colors = {
      pending: 'payment-pending',
      paid: 'payment-paid',
      failed: 'payment-failed'
    };
    return colors[status] || 'payment-pending';
  };

  const categories = ['Appetizers', 'Main Course', 'Desserts', 'Beverages', 'Specials'];

  // Calculate statistics
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(order => order.status === 'pending').length;
  const completedOrders = orders.filter(order => order.status === 'completed').length;
  const totalRevenue = orders
    .filter(order => order.status === 'completed')
    .reduce((sum, order) => sum + order.totalAmount, 0);

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="admin-header">
        <div className="header-content">
          <div className="header-info">
            <h1>👨‍💼 Admin Dashboard</h1>
            <p>
              <strong>{adminInfo?.restaurantName || 'Food Heaven Restaurant'}</strong> • 
              Welcome, <strong>{adminInfo?.username || 'Admin'}</strong>
            </p>
            {adminInfo?.email && (
              <p className="admin-email">{adminInfo.email}</p>
            )}
          </div>
          <div className="header-actions">
            <button onClick={createSampleData} className="seed-data-btn">
              🗃️ Sample Data
            </button>
            <button onClick={handleLogout} className="logout-btn">
              🚪 Logout
            </button>
          </div>
        </div>
      </header>

      {/* Statistics */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-info">
            <h3>{totalOrders}</h3>
            <p>Total Orders</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <h3>{pendingOrders}</h3>
            <p>Pending Orders</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h3>{completedOrders}</h3>
            <p>Completed</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <h3>₹{totalRevenue}</h3>
            <p>Total Revenue</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="admin-nav">
        <button 
          onClick={() => setActiveTab('orders')} 
          className={`nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
        >
          📦 Orders ({orders.length})
        </button>
        <button 
          onClick={() => setActiveTab('menu')} 
          className={`nav-btn ${activeTab === 'menu' ? 'active' : ''}`}
        >
          🍽️ Menu ({menuItems.length})
        </button>
      </nav>

      {/* Main Content */}
      <main className="admin-main">
        {activeTab === 'orders' && (
          <div className="orders-section">
            <div className="section-header">
              <h2>Recent Orders</h2>
              <p>Newest orders appear first. Manage order status and delete when needed.</p>
            </div>
            
            {orders.length === 0 ? (
              <div className="no-data">
                <div className="no-data-icon">📦</div>
                <h3>No Orders Yet</h3>
                <p>Orders from customers will appear here.</p>
                <button onClick={createSampleData} className="sample-data-btn">
                  Create Sample Orders
                </button>
              </div>
            ) : (
              <div className="orders-grid">
                {orders.map(order => (
                  <div key={order._id} className="order-card">
                    <div className="order-header">
                      <div className="order-info">
                        <h3>Order #{order.orderNumber}</h3>
                        <div className="order-meta">
                          <span>Table {order.tableId}</span>
                          <span>•</span>
                          <span>{order.customerName}</span>
                          <span>•</span>
                          <span>{new Date(order.createdAt).toLocaleString()}</span>
                        </div>
                        <div className="payment-info">
                          <span className={`payment-status ${getPaymentStatusColor(order.paymentStatus)}`}>
                            {order.paymentType} • {order.paymentStatus}
                          </span>
                        </div>
                      </div>
                      <span className={`status-badge ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </div>
                    
                    <div className="order-items">
                      <h4>Order Items:</h4>
                      {order.items.map((item, index) => (
                        <div key={index} className="order-item">
                          <span className="item-name">{item.quantity}x {item.name}</span>
                          <span className="item-price">₹{item.price * item.quantity}</span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="order-footer">
                      <div className="order-total">
                        <strong>Total: ₹{order.totalAmount}</strong>
                      </div>
                      <div className="order-actions">
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                          className="status-select"
                        >
                          <option value="pending">⏳ Pending</option>
                          <option value="preparing">👨‍🍳 Preparing</option>
                          <option value="ready">✅ Ready</option>
                          <option value="completed">📦 Completed</option>
                          <option value="cancelled">❌ Cancelled</option>
                        </select>
                        
                        <button 
                          onClick={() => deleteOrder(order._id)}
                          className="delete-btn"
                          title="Delete Order"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'menu' && (
          <div className="menu-management">
            <div className="section-header">
              <div>
                <h2>Menu Management</h2>
                <p>Add, edit, and manage your restaurant menu items</p>
              </div>
              <button 
                onClick={() => setShowMenuForm(true)}
                className="add-item-btn"
              >
                ➕ Add New Item
              </button>
            </div>

            {/* Menu Form Modal */}
            {showMenuForm && (
              <div className="menu-form-overlay">
                <div className="menu-form">
                  <div className="form-header">
                    <h3>{editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}</h3>
                    <button 
                      onClick={() => {
                        setShowMenuForm(false);
                        setEditingItem(null);
                        setMenuForm({
                          name: '',
                          description: '',
                          price: '',
                          category: 'Appetizers',
                          preparationTime: '',
                          isAvailable: true
                        });
                      }}
                      className="close-btn"
                    >
                      ✕
                    </button>
                  </div>
                  
                  <form onSubmit={handleMenuSubmit}>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Name *</label>
                        <input
                          type="text"
                          value={menuForm.name}
                          onChange={(e) => setMenuForm({...menuForm, name: e.target.value})}
                          placeholder="Enter item name"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Price (₹) *</label>
                        <input
                          type="number"
                          value={menuForm.price}
                          onChange={(e) => setMenuForm({...menuForm, price: e.target.value})}
                          placeholder="Enter price"
                          min="1"
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>Description</label>
                      <textarea
                        value={menuForm.description}
                        onChange={(e) => setMenuForm({...menuForm, description: e.target.value})}
                        placeholder="Enter item description"
                        rows="3"
                      />
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Category *</label>
                        <select
                          value={menuForm.category}
                          onChange={(e) => setMenuForm({...menuForm, category: e.target.value})}
                        >
                          {categories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Preparation Time (minutes)</label>
                        <input
                          type="number"
                          value={menuForm.preparationTime}
                          onChange={(e) => setMenuForm({...menuForm, preparationTime: e.target.value})}
                          placeholder="e.g., 15"
                          min="1"
                        />
                      </div>
                    </div>
                    
                    <div className="form-group checkbox-group">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={menuForm.isAvailable}
                          onChange={(e) => setMenuForm({...menuForm, isAvailable: e.target.checked})}
                        />
                        <span className="checkmark"></span>
                        Available for ordering
                      </label>
                    </div>
                    
                    <div className="form-actions">
                      <button 
                        type="submit" 
                        className="save-btn"
                        disabled={loading}
                      >
                        {loading ? '🔄 Saving...' : (editingItem ? '💾 Update Item' : '💾 Save Item')}
                      </button>
                      <button 
                        type="button" 
                        onClick={() => {
                          setShowMenuForm(false);
                          setEditingItem(null);
                          setMenuForm({
                            name: '',
                            description: '',
                            price: '',
                            category: 'Appetizers',
                            preparationTime: '',
                            isAvailable: true
                          });
                        }}
                        className="cancel-btn"
                        disabled={loading}
                      >
                        ❌ Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Menu Items Grid */}
            <div className="menu-items-container">
              {menuItems.length === 0 ? (
                <div className="no-data">
                  <div className="no-data-icon">🍽️</div>
                  <h3>No Menu Items</h3>
                  <p>Add your first menu item to get started.</p>
                  <button 
                    onClick={() => setShowMenuForm(true)}
                    className="sample-data-btn"
                  >
                    ➕ Add First Item
                  </button>
                </div>
              ) : (
                <div className="menu-categories">
                  {categories.map(category => {
                    const categoryItems = menuItems.filter(item => item.category === category);
                    if (categoryItems.length === 0) return null;
                    
                    return (
                      <div key={category} className="category-section">
                        <h3 className="category-title">{category}</h3>
                        <div className="menu-items-grid">
                          {categoryItems.map(item => (
                            <div key={item._id} className="menu-item-card">
                              <div className="item-header">
                                <h4>{item.name}</h4>
                                <span className={`availability ${item.isAvailable ? 'available' : 'unavailable'}`}>
                                  {item.isAvailable ? '✅' : '❌'}
                                </span>
                              </div>
                              
                              <p className="item-description">{item.description}</p>
                              
                              <div className="item-details">
                                <span className="category-badge">{item.category}</span>
                                <span className="price">₹{item.price}</span>
                                {item.preparationTime && (
                                  <span className="prep-time">⏱️ {item.preparationTime}min</span>
                                )}
                              </div>
                              
                              <div className="item-actions">
                                <button 
                                  onClick={() => editMenuItem(item)}
                                  className="edit-btn"
                                >
                                  ✏️ Edit
                                </button>
                                <button 
                                  onClick={() => deleteMenuItem(item._id)}
                                  className="delete-btn"
                                >
                                  🗑️ Delete
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;