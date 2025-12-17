import React from 'react';
import Orders from '../../components/Orders/Orders';
import '../../styles/modern-page.css'; // Modern styling

function OrdersPageModern() {
  return (
    <div className="modern-page-container">
      <div className="container">
        <Orders />
      </div>
    </div>
  );
}

export default OrdersPageModern;

