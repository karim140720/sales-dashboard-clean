import React from 'react'

const OrdersTable = ({ orders }) => (
  <table className="table">
    <thead>
      <tr>
        <th>Timestamp</th>
        <th>Customer ID</th>
        <th>Order ID</th>
        <th>Order GMV</th>
        <th>Made Order</th>
        <th>Vendor</th>
        <th>Issuer ID</th>
        <th>Notes</th>
      </tr>
    </thead>
    <tbody>
      {orders.map((order, idx) => (
        <tr key={idx}>
          <td>{order.Timestamp}</td>
          <td>{order.CustomerID}</td>
          <td>{order.OrderID}</td>
          <td>{order.OrderGMV}</td>
          <td>{order.MadeOrder}</td>
          <td>{order.Vendor}</td>
          <td>{order.IssuerID}</td>
          <td>{order.Notes}</td>
        </tr>
      ))}
    </tbody>
  </table>
)

export default OrdersTable
