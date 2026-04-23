import { useState, useRef } from 'react';

const ACCEPTED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

export default function FileUpload({ onUpload, loading, progress }) {
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const inputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && ACCEPTED_TYPES.includes(file.type)) {
      setSelectedFile(file);
      onUpload(file);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      onUpload(file);
    }
  };

  const handleClick = () => {
    if (!loading) inputRef.current?.click();
  };

  return (
    <div className="card">
      <div className="card__header">
        <div className="card__icon card__icon--blue">📁</div>
        <h2 className="card__title">Upload Media for Analysis</h2>
      </div>

      <div
        id="upload-zone"
        className={`upload-zone ${dragging ? 'upload-zone--dragging' : ''} ${loading ? 'upload-zone--uploading' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        aria-label="Upload file for analysis"
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          onChange={handleFileSelect}
          style={{ display: 'none' }}
          id="file-input"
        />

        {!loading ? (
          <>
            <div className="upload-zone__icon">
              {dragging ? '📥' : '🖼️'}
            </div>
            <div className="upload-zone__title">
              {dragging ? 'Drop your file here' : 'Drag & drop or click to upload'}
            </div>
            <div className="upload-zone__subtitle">
              Supports images and videos up to 50MB
            </div>
            <div className="upload-zone__formats">
              {['JPG', 'PNG', 'GIF', 'WebP', 'MP4', 'WebM', 'MOV'].map((fmt) => (
                <span key={fmt} className="upload-zone__format-tag">
                  {fmt}
                </span>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="spinner"></div>
            <div className="progress">
              <div className="progress__bar">
                <div
                  className="progress__fill"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                ></div>
              </div>
              <div className="progress__label">
                {progress < 30
                  ? 'Ingesting file...'
                  : progress < 60
                  ? 'Preprocessing & feature extraction...'
                  : progress < 90
                  ? 'Running AI inference...'
                  : 'Finalizing results...'}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
