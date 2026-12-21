import { useRef, useState } from 'react';
import { AlertCircle, ImagePlus, Trash2, Upload } from 'lucide-react';
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_MB,
  processItemImage,
} from '../utils/image';

function ImageUploader({ id, value, fileName, onChange, label = 'Item Photo' }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    setIsProcessing(true);

    try {
      const processed = await processItemImage(file);
      onChange(processed.dataUrl, processed.name);
    } catch (err) {
      setError(err.message || 'Could not process the selected image.');
    } finally {
      setIsProcessing(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    handleFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  const handleRemove = () => {
    setError('');
    onChange('', '');
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="form-group">
      <label htmlFor={id}>
        {label} <span className="optional-mark">(Optional)</span>
      </label>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(',')}
        onChange={handleInputChange}
        className="visually-hidden"
        aria-describedby={`${id}-hint`}
      />

      {value ? (
        <div className="image-preview-card">
          <img src={value} alt="Uploaded item preview" className="image-preview" />
          <div className="image-preview-footer">
            <span className="image-preview-name" title={fileName || 'Item photo'}>
              {fileName || 'Photo attached'}
            </span>
            <div className="image-preview-actions">
              <button
                type="button"
                className="btn-secondary btn-compact btn-with-icon"
                onClick={() => inputRef.current?.click()}
              >
                <Upload size={14} aria-hidden="true" />
                <span>Change</span>
              </button>
              <button
                type="button"
                className="btn-secondary btn-compact btn-danger-outline btn-with-icon"
                onClick={handleRemove}
              >
                <Trash2 size={14} aria-hidden="true" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className={`image-dropzone ${isDragging ? 'is-dragging' : ''} ${
            error ? 'input-error' : ''
          }`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          disabled={isProcessing}
        >
          <ImagePlus size={24} aria-hidden="true" />
          <span className="image-dropzone-title">
            {isProcessing
              ? 'Optimizing photo...'
              : 'Click to upload a photo or drag and drop'}
          </span>
          <span id={`${id}-hint`} className="image-dropzone-hint">
            JPG, PNG, WebP, or GIF &middot; max {MAX_IMAGE_SIZE_MB} MB
            (auto-resized for browser storage)
          </span>
        </button>
      )}

      {error && (
        <span className="field-error field-feedback" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <span>{error}</span>
        </span>
      )}
    </div>
  );
}

export default ImageUploader;
