import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetAllPDFsQuery, useUploadPDFMutation } from '../store/slices/pdfApi';

const PDFsList = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useGetAllPDFsQuery();
  const [uploadPDF, { isLoading: uploading }] = useUploadPDFMutation();
  const fileInputRef = useRef(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const pdfs = data?.pdfs || [];

  const openPDFInNewTab = async (pdfId) => {
    try {
      const apiBase = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const token = localStorage.getItem('token');
      const res = await fetch(`${apiBase}/pdfs/${pdfId}/file`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: 'include',
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener');
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (_) {}
  };

  if (isLoading) {
    return (
      <div className="container mt-3">
        <div className="progress">
          <div className="progress-bar progress-bar-striped progress-bar-animated" role="progressbar" style={{width: '100%'}}></div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container mt-3">
        <div className="alert alert-danger">Failed to load PDFs</div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <div className="row">
        <div className="col-12">
          <h2 className="mb-4">All PDFs</h2>
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          {success && <div className="alert alert-success" role="alert">{success}</div>}

          <div className="d-flex gap-2 mb-3">
            <input
              type="file"
              accept="application/pdf"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={async (e) => {
                setError('');
                setSuccess('');
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  await uploadPDF(file).unwrap();
                  setSuccess('PDF uploaded successfully');
                  fileInputRef.current.value = '';
                  refetch();
                } catch (err) {
                  setError(err?.data?.error || 'Failed to upload PDF');
                }
              }}
            />
            <button 
              className="btn btn-primary" 
              onClick={() => fileInputRef.current?.click()} 
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Uploading…
                </>
              ) : (
                <>
                  <i className="bi bi-upload me-2"></i>Upload PDF
                </>
              )}
            </button>
            <button 
              className="btn btn-outline-secondary" 
              onClick={() => refetch()} 
              disabled={isLoading}
            >
              <i className="bi bi-arrow-clockwise me-2"></i>Refresh
            </button>
          </div>

          <div className="row">
            {pdfs.map((pdf) => (
              <div className="col-lg-4 col-md-6 col-sm-12 mb-3" key={pdf.id}>
                <div className="card h-100">
                  <div className="card-body">
                    <div className="d-flex align-items-center mb-2">
                      <i className="bi bi-file-earmark-pdf text-primary me-2 fs-4"></i>
                      <h6 className="card-title mb-0 text-truncate">{pdf.original_name}</h6>
                    </div>
                    <p className="text-muted small mb-2">
                      {(pdf.file_size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    {pdf.is_seeded && (
                      <span className="badge bg-secondary mb-2">Sample</span>
                    )}
                    <div className="d-flex gap-1 flex-wrap">
                      <button 
                        className="btn btn-sm btn-outline-primary" 
                        onClick={() => openPDFInNewTab(pdf.id)}
                      >
                        <i className="bi bi-play me-1"></i>View
                      </button>
                      <button 
                        className="btn btn-sm btn-outline-danger" 
                        onClick={() => navigate(`/youtube/${pdf.id}`)}
                      >
                        <i className="bi bi-youtube me-1"></i>Videos
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PDFsList;


