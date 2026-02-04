import React from 'react';
import { Icon } from './Icons';

export const CustomModal = ({ isOpen, onClose, title, message, type, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="custom-modal-overlay" onClick={onClose}>
      <div className="custom-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="custom-modal-header">
          <h3>{title}</h3>
          <button className="btn-close-modal" onClick={onClose}><Icon.X /></button>
        </div>
        <div className="custom-modal-body">
          <p>{message}</p>
        </div>
        <div className="custom-modal-footer">
          {type === 'confirm' ? (
            <>
              <button className="btn-modal-secondary" onClick={onClose}>Отмена</button>
              <button className="btn-modal-danger" onClick={() => { onConfirm(); onClose(); }}>Сбросить</button>
            </>
          ) : (
            <button className="btn-modal-primary" onClick={onClose}>Понятно</button>
          )}
        </div>
      </div>
    </div>
  );
};