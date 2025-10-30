import React from "react";
import { Navigate } from "react-router-dom";

export default function NotFound() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  const sessionToken = localStorage.getItem("sessionToken");

  const isAuthenticated = currentUser && sessionToken;

  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  } else {
    return <Navigate to="/" replace />;
  }
}
