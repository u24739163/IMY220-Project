import React, { useState, useEffect } from "react";

export default function Toast({
  message,
  type = "info",
  duration = 3000,
  onClose,
  style = {},
}) {
  const [isVisible, setIsVisible] = useState(true);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      if (onClose) onClose();
    }, 300); 
  };

  if (!isVisible) return null;

  const getToastStyles = () => {
    const baseStyles = {
      position: "fixed",
      top: "20px",
      right: "20px",
      zIndex: 9999,
      minWidth: "300px",
      maxWidth: "400px",
      padding: "16px 20px",
      borderRadius: "12px",
      border: "2px solid",
      fontFamily: "SudoFont",
      fontSize: "14px",
      fontWeight: "500",
      boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
      transform: isClosing ? "translateX(100%)" : "translateX(0)",
      opacity: isClosing ? 0 : 1,
      transition: "all 0.3s ease",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "10px",
    };

    const typeStyles = {
      success: {
        backgroundColor: "#d4edda",
        borderColor: "#28a745",
        color: "#155724",
      },
      error: {
        backgroundColor: "#f8d7da",
        borderColor: "#dc3545",
        color: "#721c24",
      },
      warning: {
        backgroundColor: "#fff3cd",
        borderColor: "#ffc107",
        color: "#856404",
      },
      info: {
        backgroundColor: "#d1ecf1",
        borderColor: "#17a2b8",
        color: "#0c5460",
      },
    };

    return { ...baseStyles, ...typeStyles[type], ...style };
  };
  
  return (
    <div style={getToastStyles()}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span style={{ fontSize: "16px", fontWeight: "bold" }}>
        </span>
        <span>{message}</span>
      </div>
      <button
        onClick={handleClose}
        style={{
          background: "none",
          border: "none",
          fontSize: "18px",
          cursor: "pointer",
          padding: "0",
          width: "20px",
          height: "20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: 0.7,
        }}
        onMouseEnter={(e) => (e.target.style.opacity = 1)}
        onMouseLeave={(e) => (e.target.style.opacity = 0.7)}
      >
        ×
      </button>
    </div>
  );
}
