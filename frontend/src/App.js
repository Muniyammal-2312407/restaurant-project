import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [menu, setMenu] = useState({});
  const [orders, setOrders] = useState([]);
  const [currentView, setCurrentView] = useState('menu');

  // Fetch menu items
  const fetchMenu = async () => {
    try {
      const response = await fetch('/api/menu/restaurant123');
      const data = await response.json();
      setMenu(data);
    } catch (error) {
      console.error('Error fetching menu:', error);
    }
  };

  // Fetch orders
  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/admin/orders');
      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  useEffect(() => {
    fetchMenu();
    fetchOrders();
  }, []);

  const categories = {
    'Appetizers': '🍟 Appetizers',
    'Main Course': '🍕 Main Course', 
    'Desserts': '🍰 Desserts',
    'Beverages': '🥤 Beverages',
    'Specials': '⭐ Specials'
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>🍽️ Food Heaven Restaurant</h1>
        <nav>
          <button onClick={() => setCurrentView('menu')}>Menu</button>
          <button onClick={() => setCurrentView('orders')}>Orders</button>
          <button onClick={() => setCurrentView('admin')}>Admin</button>
        </nav>
      </header>

      <main className="app-main">
        {currentView === 'menu' && (
          <div className="menu-view">
            <h2>Our Menu</h2>
            {Object.keys(categories).map(category => (
              <div key={category} className="category-section">
                <h3>{categories[category]}</h3>
                <div className="menu-grid">
                  {menu[category]?.map(item => (
                    <div key={item._id} className="menu-item">
                      <h4>{item.name}</h4>
                      <p>{item.description}</p>
                      <div className="price">₹{item.price}</div>
                      <button className="order-btn">Add to Order</button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {currentView === 'orders' && (
          <div className="orders-view">
            <h2>Current Orders</h2>
            <div className="orders-grid">
              {orders.map(order => (
                <div key={order._id} className={`order-card ${order.status}`}>
                  <h4>Order #{order.orderNumber}</h4>
                  <p>Customer: {order.customerName || 'Walk-in'}</p>
                  <p>Status: <span className={`status ${order.status}`}>{order.status}</span></p>
                  <p>Total: ₹{order.totalAmount}</p>
                  <div className="order-items">
                    {order.items.map((item, index) => (
                      <div key={index} className="order-item">
                        {item.quantity}x {item.name} - ₹{item.price * item.quantity}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentView === 'admin' && (
          <div className="admin-view">
            <h2>Admin Dashboard</h2>
            <div className="admin-stats">
              <div className="stat-card">
                <h3>Total Orders</h3>
                <p>{orders.length}</p>
              </div>
              <div className="stat-card">
                <h3>Pending</h3>
                <p>{orders.filter(o => o.status === 'pending').length}</p>
              </div>
              <div className="stat-card">
                <h3>Preparing</h3>
                <p>{orders.filter(o => o.status === 'preparing').length}</p>
              </div>
              <div className="stat-card">
                <h3>Ready</h3>
                <p>{orders.filter(o => o.status === 'ready').length}</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;