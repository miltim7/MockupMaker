import React from 'react';
import { Icon } from './Icons';

export const EditorPanel = ({ editor, setEditor, onUpdate, resultUrl, onBgChange, format, setFormat }) => {
  
  const getFileSize = (dataUrl) => {
    if (!dataUrl) return '0 MB';
    const approxBytes = Math.round((dataUrl.length * 3) / 4);
    const sizeInMB = approxBytes / (1024 * 1024);
    return sizeInMB.toFixed(1) + ' MB';
  };

  const realSize = getFileSize(resultUrl);

  return (
    <div className="editor-sidebar">
      <div className="control-group">
        <span className="control-label">Текст на фото</span>
        <div className="input-box">
          <input 
            type="text" 
            placeholder="texnosenzur.az" 
            value={editor.text} 
            onChange={(e) => setEditor(p => ({ ...p, text: e.target.value }))} 
          />
        </div>
      </div>

      <div className="control-group">
        <span className="control-label">Цвет фона</span>
        <label className="color-picker-wrapper">
          <div className="color-swatch" style={{ background: editor.color }}>
            <input type="color" value={editor.color} onChange={onBgChange} />
          </div>
          <span className="color-value">{editor.color}</span>
        </label>
      </div>

      <div className="control-group">
        <span className="control-label">Цвет текста</span>
        <label className="color-picker-wrapper">
          <div className="color-swatch" style={{ background: editor.textColor }}>
            <input type="color" value={editor.textColor} onChange={(e) => setEditor(p => ({ ...p, textColor: e.target.value }))} />
          </div>
          <span className="color-value">{editor.textColor}</span>
        </label>
      </div>

      <div className="control-group" style={{ marginTop: '1rem' }}>
        <button className="btn-apply" onClick={onUpdate}>
          <Icon.Refresh /> Применить изменения
        </button>
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '0.5rem 0' }} />

      <div className="control-group">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="control-label">Формат файла</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)', fontFamily: 'monospace' }}>
            {realSize}
          </span>
        </div>
        <div className="format-toggle">
          <button 
            className={`toggle-item ${format === 'png' ? 'active' : ''}`} 
            onClick={() => setFormat('png')}
          >
            PNG (HQ)
          </button>
          <button 
            className={`toggle-item ${format === 'jpeg' ? 'active' : ''}`} 
            onClick={() => setFormat('jpeg')}
          >
            JPG (Lite)
          </button>
        </div>
      </div>

      <div className="control-group">
        <a 
          href={resultUrl} 
          download={`mockup.${format === 'jpeg' ? 'jpg' : 'png'}`} 
          className="btn-download"
        >
          <Icon.Download /> Скачать {format.toUpperCase() === 'JPEG' ? 'JPG' : 'PNG'}
        </a>
      </div>
    </div>
  );
};