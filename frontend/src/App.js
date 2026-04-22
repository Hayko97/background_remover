import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

export default function App() {
  const [originalImage, setOriginalImage] = useState(null);
  const [resultImage, setResultImage] = useState(null);
  const [resultFilename, setResultFilename] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const processFile = useCallback((file) => {
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Unsupported format. Please upload a JPEG, PNG, or WebP image.');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError('File is too large. Maximum size is 20MB.');
      return;
    }

    setError('');
    setResultImage(null);
    setOriginalImage(URL.createObjectURL(file));

    const formData = new FormData();
    formData.append('image', file);

    setLoading(true);
    axios
      .post('/api/remove-background/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((res) => {
        setResultImage(res.data.image);
        setResultFilename(res.data.filename);
      })
      .catch((err) => {
        const msg = err.response?.data?.error || 'Something went wrong. Please try again.';
        setError(msg);
      })
      .finally(() => setLoading(false));
  }, []);

  const onDrop = useCallback(
    (acceptedFiles) => {
      setDragActive(false);
      if (acceptedFiles.length > 0) processFile(acceptedFiles[0]);
    },
    [processFile]
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
    accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] },
    multiple: false,
    maxSize: MAX_FILE_SIZE,
  });

  const handleReset = () => {
    setOriginalImage(null);
    setResultImage(null);
    setResultFilename('');
    setError('');
    setLoading(false);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = resultFilename || 'no_background.png';
    link.click();
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">✦</span>
            <span className="logo-text">BGRemover</span>
          </div>
          <span className="header-badge">AI Powered</span>
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <h1 className="hero-title">
          Remove Background <br />
          <span className="hero-accent">Instantly & Free</span>
        </h1>
        <p className="hero-subtitle">
          Upload any photo and our AI will precisely cut out the background in seconds.
        </p>
      </section>

      {/* Main Card */}
      <main className="main">
        {!originalImage ? (
          /* Upload Zone */
          <div
            {...getRootProps()}
            className={`dropzone ${dragActive ? 'dropzone--active' : ''}`}
          >
            <input {...getInputProps()} />
            <div className="dropzone-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </div>
            <p className="dropzone-title">Drop your image here</p>
            <p className="dropzone-sub">or <span className="dropzone-link">browse to upload</span></p>
            <p className="dropzone-hint">Supports JPEG, PNG, WebP · Max 20MB</p>
          </div>
        ) : (
          /* Results */
          <div className="results">
            <div className="image-panels">
              {/* Original */}
              <div className="panel">
                <div className="panel-label">
                  <span className="panel-dot panel-dot--original" />
                  Original
                </div>
                <div className="panel-img-wrap">
                  <img src={originalImage} alt="Original" className="panel-img" />
                </div>
              </div>

              {/* Result */}
              <div className="panel">
                <div className="panel-label">
                  <span className="panel-dot panel-dot--result" />
                  Background Removed
                </div>
                <div className="panel-img-wrap panel-img-wrap--checker">
                  {loading ? (
                    <div className="spinner-wrap">
                      <div className="spinner" />
                      <p className="spinner-text">Processing…</p>
                    </div>
                  ) : resultImage ? (
                    <img src={resultImage} alt="Result" className="panel-img" />
                  ) : (
                    <div className="panel-placeholder">
                      <span>Result will appear here</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="error-banner">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                {error}
              </div>
            )}

            {/* Actions */}
            <div className="actions">
              <button className="btn btn--ghost" onClick={handleReset}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 1 0 .49-4.95" />
                </svg>
                Upload New Image
              </button>
              {resultImage && (
                <button className="btn btn--primary" onClick={handleDownload}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Download PNG
                </button>
              )}
            </div>
          </div>
        )}

        {/* Error on upload screen */}
        {!originalImage && error && (
          <div className="error-banner error-banner--standalone">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
          </div>
        )}
      </main>

      {/* Features */}
      <section className="features">
        {[
          { icon: '⚡', title: 'Lightning Fast', desc: 'Get results in seconds with our optimized AI model.' },
          { icon: '🎯', title: 'Precise Cutout', desc: 'Fine details like hair and transparent edges handled perfectly.' },
          { icon: '🔒', title: 'Private & Secure', desc: 'Images are processed locally and never stored on our servers.' },
        ].map((f) => (
          <div className="feature-card" key={f.title}>
            <span className="feature-icon">{f.icon}</span>
            <h3 className="feature-title">{f.title}</h3>
            <p className="feature-desc">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>Built with Django & React · Powered by <a href="https://github.com/danielgatis/rembg" target="_blank" rel="noreferrer">rembg</a></p>
      </footer>
    </div>
  );
}
