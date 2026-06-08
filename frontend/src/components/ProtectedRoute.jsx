import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * Route protection wrapper. Checks token availability and redirects.
 */
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
