import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useGetAllPDFsQuery } from '../store/slices/pdfApi';
import { useGetDashboardQuery } from '../store/slices/progressApi';

const Dashboard = () => {
  const [pdfs, setPdfs] = useState([]);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: pdfsData, isLoading: pdfsLoading, isError: pdfsError } = useGetAllPDFsQuery();
  const { data: dashboardData, isLoading: progressLoading, isError: progressError } = useGetDashboardQuery();

  useEffect(() => {
    if (pdfsData?.pdfs) setPdfs(pdfsData.pdfs);
    if (dashboardData?.dashboard) setProgress(dashboardData.dashboard);
  }, [pdfsData, dashboardData]);

  useEffect(() => {
    if (pdfsError || progressError) setError('Failed to load dashboard data');
  }, [pdfsError, progressError]);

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
      // Optional: revoke later
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (_) {}
  };

  const handleGenerateQuiz = (pdfId) => {
    navigate(`/quiz/generate?pdfId=${pdfId}`);
  };

  const handleChat = (pdfId) => {
    navigate(`/chat?pdfId=${pdfId}`);
  };

  const handleYouTubeRecommendations = (pdfId) => {
    navigate(`/youtube/${pdfId}`);
  };

  if (pdfsLoading || progressLoading) {
    return (
      <div className="container mt-3">
        <div className="progress">
          <div className="progress-bar progress-bar-striped progress-bar-animated" role="progressbar" style={{width: '100%'}}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <div className="row">
        <div className="col-12">
          <h2 className="mb-4">Welcome back, {user?.username}!</h2>
          
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
        </div>
      </div>

      <div className="row">
        {/* Quick Stats */}
        <div className="col-lg-8 col-md-12 mb-4">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Your Learning Progress</h5>
              {progress ? (
                <div className="row">
                  <div className="col-6 col-md-3 mb-3">
                    <div className="text-center">
                      <h3 className="text-primary">{progress.stats?.total_quizzes || 0}</h3>
                      <p className="text-muted mb-0">Quizzes Taken</p>
                    </div>
                  </div>
                  <div className="col-6 col-md-3 mb-3">
                    <div className="text-center">
                      <h3 className="text-primary">{Math.round(progress.stats?.average_score || 0)}%</h3>
                      <p className="text-muted mb-0">Average Score</p>
                    </div>
                  </div>
                  <div className="col-6 col-md-3 mb-3">
                    <div className="text-center">
                      <h3 className="text-primary">{progress.stats?.total_chat_sessions || 0}</h3>
                      <p className="text-muted mb-0">Chat Sessions</p>
                    </div>
                  </div>
                  <div className="col-6 col-md-3 mb-3">
                    <div className="text-center">
                      <h3 className="text-primary">{progress.stats?.total_pdfs || 0}</h3>
                      <p className="text-muted mb-0">PDFs Uploaded</p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-muted">No progress data available yet. Start by uploading a PDF and taking a quiz!</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="col-lg-4 col-md-12 mb-4">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Quick Actions</h5>
              <div className="d-grid gap-2">
                <button
                  className="btn btn-outline-primary"
                  onClick={() => navigate('/pdfs')}
                >
                  <i className="bi bi-upload me-2"></i>Upload PDF
                </button>
                <button
                  className="btn btn-outline-secondary"
                  onClick={() => navigate('/quiz/generate')}
                >
                  <i className="bi bi-question-circle me-2"></i>Generate Quiz
                </button>
                <button
                  className="btn btn-outline-success"
                  onClick={() => navigate('/chat')}
                >
                  <i className="bi bi-chat-dots me-2"></i>Start Chat
                </button>
                <button
                  className="btn btn-outline-warning"
                  onClick={() => navigate('/progress')}
                >
                  <i className="bi bi-graph-up me-2"></i>View Progress
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Available PDFs */}
        <div className="col-12 mb-4">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Available Course Materials</h5>
              {pdfs.length > 0 ? (
                <div className="row">
                  {pdfs.map((pdf) => (
                    <div className="col-lg-4 col-md-6 col-sm-12 mb-3" key={pdf.id}>
                      <div 
                        className="card h-100 border-0 shadow-sm"
                        style={{ cursor: 'pointer' }}
                        onClick={() => openPDFInNewTab(pdf.id)}
                      >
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
                          <div className="d-flex flex-wrap gap-1">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={(e) => {
                                e.stopPropagation();
                                openPDFInNewTab(pdf.id);
                              }}
                            >
                              <i className="bi bi-play me-1"></i>View
                            </button>
                            <button
                              className="btn btn-sm btn-outline-secondary"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleGenerateQuiz(pdf.id);
                              }}
                            >
                              <i className="bi bi-question-circle me-1"></i>Quiz
                            </button>
                            <button
                              className="btn btn-sm btn-outline-success"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleChat(pdf.id);
                              }}
                            >
                              <i className="bi bi-chat-dots me-1"></i>Chat
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleYouTubeRecommendations(pdf.id);
                              }}
                            >
                              <i className="bi bi-youtube me-1"></i>Videos
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted">No PDFs available. Upload your first course material to get started!</p>
              )}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        {progress?.recentAttempts && progress.recentAttempts.length > 0 && (
          <div className="col-12">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Recent Quiz Attempts</h5>
                <div className="list-group list-group-flush">
                  {progress.recentAttempts.slice(0, 5).map((attempt) => (
                    <div key={attempt.id} className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <h6 className="mb-1">{attempt.quiz_title}</h6>
                        <p className="mb-0 text-muted">
                          Score: {attempt.score}/{attempt.total_questions} ({Math.round((attempt.score/attempt.total_questions)*100)}%)
                        </p>
                      </div>
                      <span className="badge bg-primary">
                        {new Date(attempt.completed_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
