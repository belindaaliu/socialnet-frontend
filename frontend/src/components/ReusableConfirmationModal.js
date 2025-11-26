import React from 'react';
import ReactDOM from 'react-dom'; // Import ReactDOM for Portals

const ReusableConfirmationModal = ({
  visible,
  title,
  message,
  confirmText = "Confirm", 
  onCancel,
  onConfirm,
  confirmButtonClass = "btn-danger", 
}) => {
  if (!visible) return null;

  // Ensure a portal root exists in the main index.html (e.g., <div id="portal-root"></div>)
  const portalRoot = document.getElementById('portal-root') || document.body;

  return ReactDOM.createPortal(
    // 1. Stop propagation when clicking on the backdrop itself (Still important)
    <div className="modal-backdrop-custom" onClick={(e) => e.stopPropagation()}> 
      <div className="modal-dialog-custom">
        <h5>{title || "Confirm Action"}</h5>
        <p>{message || "Are you sure you want to proceed?"}</p>
        <div className="d-flex justify-content-end gap-2 mt-3">
          
          <button 
            className="btn btn-secondary" 
            onClick={(e) => {
              e.stopPropagation(); 
              onCancel();
            }}
          >
            Cancel
          </button>

          <button
            className={`btn ${confirmButtonClass}`} 
            onClick={(e) => {
              e.stopPropagation();
              onConfirm();
            }}
          >
            {confirmText} 
          </button>
        </div>
      </div>
    </div>,
    portalRoot
  );
};

export default ReusableConfirmationModal;