import React, { createContext, useContext, useState } from "react";
import Toast from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    confirmText: "Confirm",
    cancelText: "Cancel",
    type: "danger",
  });

  const showToast = (message, type = "info", duration = 3000) => {
    const id = Date.now() + Math.random();
    const newToast = { id, message, type, duration };

    setToasts((prev) => [...prev, newToast]);

    // Auto-remove toast after duration
    setTimeout(() => {
      removeToast(id);
    }, duration + 300); // Add 300ms for close animation
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  // Convenience methods
  const showSuccess = (message, duration) =>
    showToast(message, "success", duration);
  const showError = (message, duration) =>
    showToast(message, "error", duration);
  const showWarning = (message, duration) =>
    showToast(message, "warning", duration);
  const showInfo = (message, duration) => showToast(message, "info", duration);

  // Confirmation dialog method
  const showConfirm = ({
    title,
    message,
    onConfirm,
    confirmText = "Confirm",
    cancelText = "Cancel",
    type = "danger",
  }) => {
    return new Promise((resolve) => {
      setConfirmDialog({
        isOpen: true,
        title,
        message,
        onConfirm: () => {
          onConfirm && onConfirm();
          resolve(true);
        },
        confirmText,
        cancelText,
        type,
      });
    });
  };

  const closeConfirm = () => {
    setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <ToastContext.Provider
      value={{
        showToast,
        showSuccess,
        showError,
        showWarning,
        showInfo,
        showConfirm,
      }}
    >
      {children}

      {/* Render toasts */}
      <div style={{ position: "fixed", top: 0, right: 0, zIndex: 10000 }}>
        {toasts.map((toast, index) => (
          <div
            key={toast.id}
            style={{
              marginTop: index > 0 ? "10px" : "0",
              transform: `translateY(${index * 70}px)`,
            }}
          >
            <Toast
              message={toast.message}
              type={toast.type}
              duration={toast.duration}
              onClose={() => removeToast(toast.id)}
            />
          </div>
        ))}
      </div>

      {/* Render confirmation dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={closeConfirm}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        cancelText={confirmDialog.cancelText}
        type={confirmDialog.type}
      />
    </ToastContext.Provider>
  );
};
