import React, { useState } from 'react';
import { Icon } from './Icons';

const DropZoneItem = ({ id, file, preview, iconActive, iconInactive, label, sub, onUpload, onRemove, className = '' }) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const fakeEvent = { target: { files: [e.dataTransfer.files[0]] } };
      onUpload(id, fakeEvent);
    }
  };

  return (
    <label 
      className={`dropzone ${className} ${file ? 'filled' : ''} ${isDragOver ? 'drag-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input type="file" accept="image/*" onChange={(e) => onUpload(id, e)} className="hidden" />
      
      {preview && <img src={preview} className="preview-bg" alt="preview" />}
      
      {file && (
        <button className="btn-remove" onClick={(e) => onRemove(id, e)}>
          <Icon.X />
        </button>
      )}
      
      <div className="zone-content">
        <div className="zone-icon">
          {file ? <Icon.Check /> : (isDragOver ? <Icon.Upload /> : iconInactive)}
        </div>
        <span className="zone-label">{file ? 'Загружено' : label}</span>
        <span className="zone-sub">{sub}</span>
      </div>
    </label>
  );
};

export const UploadGrid = ({ tab, files, previews, onUpload, onRemove }) => {
  if (tab === 'split') {
    return (
      <div className="trio-grid" style={{ gridTemplateColumns: '1fr' }}>
        <DropZoneItem 
          id="split"
          file={files.split}
          preview={previews.split}
          iconInactive={<Icon.Upload />}
          label="Длинный скриншот"
          sub="PNG, JPG"
          onUpload={onUpload}
          onRemove={onRemove}
          className="split-zone"
        />
      </div>
    );
  }

  return (
    <div className="trio-grid">
      <DropZoneItem 
        id="desktop"
        file={files.desktop}
        preview={previews.desktop}
        iconInactive={<Icon.Desktop />}
        label="Desktop"
        sub="1920x1080"
        onUpload={onUpload}
        onRemove={onRemove}
      />
      <DropZoneItem 
        id="tablet"
        file={files.tablet}
        preview={previews.tablet}
        iconInactive={<Icon.Tablet />}
        label="Tablet"
        sub="Вертикально"
        onUpload={onUpload}
        onRemove={onRemove}
      />
      <DropZoneItem 
        id="mobile"
        file={files.mobile}
        preview={previews.mobile}
        iconInactive={<Icon.Mobile />}
        label="Mobile"
        sub="Вертикально"
        onUpload={onUpload}
        onRemove={onRemove}
      />
    </div>
  );
};