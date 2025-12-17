/**
 * Custom Hook: useOnlineOrderState
 * Manages online order modal and bundle generation state
 */

import { useState } from 'react';

export function useOnlineOrderState() {
  const [orderIdList, setOrderIdList] = useState([]);
  const [orderDetails, setOrderDetails] = useState(null);
  const [selectedCustomerForBundle, setSelectedCustomerForBundle] = useState(null);
  const [products, setProducts] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [selectedOrderUser, setSelectedOrderUser] = useState('');
  const [onlineOrderLoading, setOnlineOrderLoading] = useState(false);
  const [onlineOrderError, setOnlineOrderError] = useState(null);
  const [onlineOrderSuccess, setOnlineOrderSuccess] = useState(null);

  return {
    orderIdList,
    setOrderIdList,
    orderDetails,
    setOrderDetails,
    selectedCustomerForBundle,
    setSelectedCustomerForBundle,
    products,
    setProducts,
    selectedOrderId,
    setSelectedOrderId,
    selectedOrderUser,
    setSelectedOrderUser,
    onlineOrderLoading,
    setOnlineOrderLoading,
    onlineOrderError,
    setOnlineOrderError,
    onlineOrderSuccess,
    setOnlineOrderSuccess,
  };
}
