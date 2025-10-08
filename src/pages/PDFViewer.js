import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import { useGetPDFQuery } from '../store/slices/pdfApi';

// Set up PDF.js worker using bundler-resolved URL
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

const PDFViewer = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [pdf, setPdf] = useState(null);
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [error, setError] = useState('');
  const [pdfFileSpec, setPdfFileSpec] = useState(null);

  const { data: pdfData, isLoading: pdfLoading, isError: pdfError } = useGetPDFQuery(id);

  useEffect(() => {
    if (pdfData?.pdf) setPdf(pdfData.pdf);
  }, [pdfData]);

  useEffect(() => {
    const apiBase = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
    const token = localStorage.getItem('token');
    setPdfFileSpec({
      url: `${apiBase}/pdfs/${id}/file`,
      httpHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    });
  }, [id]);

  useEffect(() => {
    if (pdfError) setError('Failed to load PDF');
  }, [pdfError]);

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
  };

  const goToPrevPage = () => {
    setPageNumber(prev => Math.max(prev - 1, 1));
  };

  const goToNextPage = () => {
    setPageNumber(prev => Math.min(prev + 1, numPages));
  };

  const handleGenerateQuiz = () => {
    navigate(`/quiz/generate?pdfId=${id}`);
  };

  const handleStartChat = () => {
    navigate(`/chat?pdfId=${id}`);
  };

  const handleYouTubeRecommendations = () => {
    navigate(`/youtube/${id}`);
  };

  const handleUploadNew = () => {
    navigate('/dashboard');
  };

  if (pdfLoading) {
    return (
      <div className="container-fluid py-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-fluid py-4">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/dashboard')}
        >
          <i className="bi bi-arrow-left me-2"></i>Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <nav className="navbar navbar-expand-lg navbar-light bg-light border-bottom">
        <div className="container-fluid">
          <button
            className="btn btn-outline-secondary me-3"
            onClick={() => navigate('/dashboard')}
          >
            <i className="bi bi-arrow-left"></i>
          </button>
          <div className="flex-grow-1">
            <h6 className="mb-0">{pdf?.original_name}</h6>
            <div className="d-flex gap-2 mt-1">
              <span className="badge bg-outline-secondary">
                {(pdf?.file_size / 1024 / 1024).toFixed(2)} MB
              </span>
              {pdf?.is_seeded && (
                <span className="badge bg-secondary">Sample Content</span>
              )}
            </div>
          </div>
          <div className="d-flex gap-2">
            <button
              className="btn btn-outline-primary btn-sm"
              onClick={handleGenerateQuiz}
            >
              <i className="bi bi-question-circle me-1"></i>Generate Quiz
            </button>
            <button
              className="btn btn-outline-success btn-sm"
              onClick={handleStartChat}
            >
              <i className="bi bi-chat-dots me-1"></i>Chat
            </button>
            <button
              className="btn btn-outline-danger btn-sm"
              onClick={handleYouTubeRecommendations}
            >
              <i className="bi bi-youtube me-1"></i>Videos
            </button>
          </div>
        </div>
      </nav>

      <div className="container-fluid py-4">
        <div className="row">
          {/* PDF Viewer */}
          <div className="col-12 col-lg-8">
            <div className="card">
              <div className="card-body">
                <div className="d-flex justify-content-center mb-3">
                  <div className="d-flex align-items-center gap-2">
                    <button
                      className="btn btn-outline-secondary btn-sm"
                      onClick={goToPrevPage}
                      disabled={pageNumber <= 1}
                    >
                      Previous
                    </button>
                    <span className="text-center" style={{ minWidth: '100px' }}>
                      Page {pageNumber} of {numPages}
                    </span>
                    <button
                      className="btn btn-outline-secondary btn-sm"
                      onClick={goToNextPage}
                      disabled={pageNumber >= numPages}
                    >
                      Next
                    </button>
                  </div>
                </div>
                
                <div className="d-flex justify-content-center">
                  {pdfFileSpec && (
                    <Document
                      file={pdfFileSpec}
                      onLoadSuccess={onDocumentLoadSuccess}
                      onLoadError={(e) => setError('Failed to load PDF file')}
                      loading={
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                      }
                    >
                      <Page 
                        pageNumber={pageNumber} 
                        width={Math.min(800, window.innerWidth * 0.6)}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                      />
                    </Document>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* PDF Content and Actions */}
          <div className="col-12 col-lg-4">
            <div className="d-flex flex-column gap-3">
              {/* Quick Actions */}
              <div className="card">
                <div className="card-body">
                  <h6 className="card-title">Quick Actions</h6>
                  <div className="d-grid gap-2">
                    <button
                      className="btn btn-primary"
                      onClick={handleGenerateQuiz}
                    >
                      <i className="bi bi-question-circle me-2"></i>Generate Quiz
                    </button>
                    <button
                      className="btn btn-success"
                      onClick={handleStartChat}
                    >
                      <i className="bi bi-chat-dots me-2"></i>Start Chat
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={handleYouTubeRecommendations}
                    >
                      <i className="bi bi-youtube me-2"></i>Find Videos
                    </button>
                  </div>
                </div>
              </div>

              {/* PDF Content Preview */}
              {pdf?.pages && pdf.pages.length > 0 && (
                <div className="card">
                  <div className="card-body">
                    <h6 className="card-title">Content Preview</h6>
                    <div style={{ maxHeight: '400px', overflow: 'auto' }}>
                      {pdf.pages.slice(0, 3).map((page, index) => (
                        <div key={index} className="mb-3">
                          <h6 className="text-primary mb-2">Page {page.page_number}</h6>
                          <p 
                            className="text-muted small"
                            style={{ 
                              maxHeight: '100px', 
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 4,
                              WebkitBoxOrient: 'vertical'
                            }}
                          >
                            {page.chunk_text}
                          </p>
                          {index < 2 && <hr />}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Upload New PDF */}
              <div className="card">
                <div className="card-body">
                  <h6 className="card-title">Need More Content?</h6>
                  <button
                    className="btn btn-outline-primary w-100"
                    onClick={handleUploadNew}
                  >
                    <i className="bi bi-upload me-2"></i>Upload New PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PDFViewer;
