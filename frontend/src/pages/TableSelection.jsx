import React from 'react';
import { useNavigate } from 'react-router-dom';
import './TableSelection.css';

const TableSelection = () => {
  const navigate = useNavigate();
  const tables = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const restaurantId = 'restaurant123';
  
  // Get customer name from localStorage
  const customerName = localStorage.getItem('customerName') || 'Customer';

  const handleTableSelect = (tableNumber) => {
    navigate(`/menu/${restaurantId}/${tableNumber}`);
  };

  const handleBackToLogin = () => {
    navigate('/login');
  };

  return (
    <div className="table-selection-container">
      <div className="table-selection-card">
        <button onClick={handleBackToLogin} className="back-button">
          ← Back to Login
        </button>
        
        <h1 className="restaurant-title">🍽️ Food Heaven</h1>
        <p className="restaurant-subtitle">Welcome, <strong>{customerName}</strong>! Select your table</p>
        
        <div className="tables-grid">
          {tables.map(table => (
            <button
              key={table}
              onClick={() => handleTableSelect(table)}
              className="table-button"
            >
              Table {table}
            </button>
          ))}
        </div>
        
        <div className="info-text">
          <p>Select your table to view menu and place order</p>
        </div>
      </div>
    </div>
  );
};

export default TableSelection;