import React, { useState, useRef } from 'react';

const ImageScanner = ({ onScan, isProcessing, t }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    if (!file.type.match('image.*')) {
      alert('Please upload an image file.');
      return;
    }
    
    setSelectedFile(file);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const triggerAnalysis = () => {
    if (selectedFile && !isProcessing) {
      onScan(selectedFile);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <h2 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)' }}>{t('scan_report')}</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        {t('drop_image')}
      </p>

      {!selectedFile ? (
        <div 
          className={`scan-zone ${dragActive ? 'active' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current.click()}
          style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}
        >
          <input 
            ref={inputRef}
            type="file" 
            accept="image/*" 
            multiple={false} 
            onChange={handleChange} 
            style={{ display: 'none' }} 
          />
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '1rem' }}>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{t('drop_image')}</h3>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div 
            className={`scan-zone ${isProcessing ? 'scanning' : ''}`} 
            style={{ flex: 1, padding: 0, overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}
          >
            <div className="scan-line"></div>
            <img 
              src={previewUrl} 
              alt="Scan Preview" 
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', opacity: isProcessing ? 0.7 : 1 }} 
            />
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem' }}>
            <button 
              className="btn" 
              onClick={clearSelection}
              disabled={isProcessing}
            >
              Cancel
            </button>
            <button 
              className="btn primary" 
              onClick={triggerAnalysis}
              disabled={isProcessing}
            >
            {isProcessing ? t('scanning') : t('analyze')}
          </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageScanner;
