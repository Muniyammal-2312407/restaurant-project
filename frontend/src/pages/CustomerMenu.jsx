import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './CustomerMenu.css';

const CustomerMenu = () => {
  const { restaurantId, tableId } = useParams();
  const navigate = useNavigate();
  const [menu, setMenu] = useState({});
  const [cart, setCart] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMenu();
  }, [restaurantId]);

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/menu/${restaurantId}`);
      setMenu(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching menu:', error);
      setLoading(false);
      alert('Failed to load menu. Please try again.');
    }
  };

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(cartItem => cartItem._id === item._id);
      if (existing) {
        return prev.map(cartItem =>
          cartItem._id === item._id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId) => {
    setCart(prev => prev.filter(item => item._id !== itemId));
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(itemId);
      return;
    }
    setCart(prev => prev.map(item =>
      item._id === itemId ? { ...item, quantity: newQuantity } : item
    ));
  };

  const getTotalAmount = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const placeOrder = async (paymentType) => {
    if (cart.length === 0) {
      alert('Your cart is empty! Please add some items.');
      return;
    }

    try {
      const customerName = localStorage.getItem('customerName') || 'Customer';
      
      const orderData = {
        restaurantId,
        tableId,
        customerName,
        items: cart,
        totalAmount: getTotalAmount(),
        paymentType: paymentType
      };

      const response = await axios.post('http://localhost:5000/api/orders', orderData);
      
      if (paymentType === 'online') {
        alert(`💳 Online Payment Processing...\nOrder #${response.data.orderNumber} will be confirmed after payment.`);
      } else {
        alert(`✅ Order Placed Successfully!\n\nOrder Number: ${response.data.orderNumber}\nTable: ${tableId}\nCustomer: ${customerName}\nTotal: ₹${getTotalAmount()}\n\nPlease pay at the counter.`);
      }
      
      setCart([]);
    } catch (error) {
      console.error('Error placing order:', error);
      alert('❌ Failed to place order. Please try again.');
    }
  };

  const handleBackToTables = () => {
    navigate('/tables');
  };

  const customerName = localStorage.getItem('customerName') || 'Customer';
  const categories = ['All', ...Object.keys(menu)];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">🍽️</div>
        <p>Loading menu...</p>
      </div>
    );
  }

  return (
    <div className="customer-menu-container">
      {/* Header */}
      <header className="menu-header">
        <div className="header-content">
          <div className="header-left">
            <button onClick={handleBackToTables} className="back-button">
              ← Tables
            </button>
            <div>
              <h1>🍽️ Food Heaven</h1>
              <p>Welcome, {customerName} • Table {tableId}</p>
            </div>
          </div>
          <div className="cart-summary">
            <div className="cart-icon">🛒 {cart.length} items</div>
            <div className="total-amount">Total: ₹{getTotalAmount()}</div>
          </div>
        </div>
      </header>

      <div className="menu-content">
        {/* Menu Section */}
        <div className="menu-section">
          <h2>Our Menu</h2>
          
          {/* Category Tabs */}
          <div className="category-tabs">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`category-tab ${activeCategory === category ? 'active' : ''}`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Menu Items */}
          <div className="menu-items-container">
            {activeCategory === 'All' ? (
              // Show all categories
              Object.keys(menu).map(category => (
                <div key={category} className="category-section">
                  <h3 className="category-title">{category}</h3>
                  <div className="menu-items-grid">
                    {menu[category].map(item => (
                      <div key={item._id} className="menu-item-card">
                        <div className="item-header">
                          <div className="item-info">
                            <h4>{item.name}</h4>
                            <p className="item-description">{item.description}</p>
                          </div>
                          <div className="item-price">₹{item.price}</div>
                        </div>
                        {item.preparationTime && (
                          <p className="prep-time">⏱️ {item.preparationTime} mins</p>
                        )}
                        <button
                          onClick={() => addToCart(item)}
                          className="add-to-cart-btn"
                        >
                          Add to Cart
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              // Show specific category
              <div className="category-section">
                <h3 className="category-title">{activeCategory}</h3>
                <div className="menu-items-grid">
                  {menu[activeCategory]?.map(item => (
                    <div key={item._id} className="menu-item-card">
                      <div className="item-header">
                        <div className="item-info">
                          <h4>{item.name}</h4>
                          <p className="item-description">{item.description}</p>
                        </div>
                        <div className="item-price">₹{item.price}</div>
                      </div>
                      {item.preparationTime && (
                        <p className="prep-time">⏱️ {item.preparationTime} mins</p>
                      )}
                      <button
                        onClick={() => addToCart(item)}
                        className="add-to-cart-btn"
                      >
                        Add to Cart
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Cart Section */}
        <div className="cart-section">
          <div className="cart-card">
            <h3>Your Order 🛒</h3>
            
            {cart.length === 0 ? (
              <div className="empty-cart">
                <p>Your cart is empty</p>
                <p className="cart-hint">Add items from the menu to get started!</p>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map(item => (
                    <div key={item._id} className="cart-item">
                      <div className="item-details">
                        <h5>{item.name}</h5>
                        <p>₹{item.price} × {item.quantity}</p>
                        <p className="item-category">{item.category}</p>
                      </div>
                      <div className="quantity-controls">
                        <button 
                          onClick={() => updateQuantity(item._id, item.quantity - 1)}
                          className="quantity-btn"
                        >
                          −
                        </button>
                        <span className="quantity">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item._id, item.quantity + 1)}
                          className="quantity-btn"
                        >
                          +
                        </button>
                        <button 
                          onClick={() => removeFromCart(item._id)}
                          className="remove-btn"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-total">
                  <div className="total-line">
                    <span>Subtotal:</span>
                    <span>₹{getTotalAmount()}</span>
                  </div>
                  <div className="total-line grand-total">
                    <span>Total Amount:</span>
                    <span>₹{getTotalAmount()}</span>
                  </div>
                  
                  <div className="payment-buttons">
                    <button 
                      onClick={() => placeOrder('online')}
                      className="pay-online-btn"
                    >
                      💳 Pay Online
                    </button>
                    <button 
                      onClick={() => placeOrder('offline')}
                      className="pay-offline-btn"
                    >
                      🏃 Pay at Counter
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerMenu;