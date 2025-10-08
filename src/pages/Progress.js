import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetDashboardQuery, useGetAnalyticsQuery, useGetTopicProgressQuery } from '../store/slices/progressApi';

const Progress = () => {
  const navigate = useNavigate();
  
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const { data: dashboardData, isLoading: loading, isError } = useGetDashboardQuery();

  useEffect(() => {
    if (dashboardData?.dashboard) setProgress(dashboardData.dashboard);
    if (isError) setError('Failed to load progress data');
  }, [dashboardData, isError]);

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  if (loading) {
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
          onClick={handleBackToDashboard}
        >
          <i className="bi bi-arrow-left me-2"></i>Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <div className="row">
        <div className="col-12">
          <button
            className="btn btn-outline-primary mb-3"
            onClick={handleBackToDashboard}
          >
            <i className="bi bi-arrow-left me-2"></i>Back to Dashboard
          </button>

          <h2 className="mb-3">Learning Progress</h2>
          <p className="text-muted mb-4">
            Track your learning journey and identify areas for improvement.
          </p>

          {progress ? (
            <div className="row">
              {/* Overall Statistics */}
              <div className="col-12 mb-4">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Overall Statistics</h5>
                    <div className="row">
                      <div className="col-6 col-md-3 mb-3">
                        <div className="text-center">
                          <i className="bi bi-question-circle text-primary fs-1 mb-2"></i>
                          <h3 className="text-primary">{progress.stats?.total_quizzes || 0}</h3>
                          <p className="text-muted mb-0">Quizzes Taken</p>
                        </div>
                      </div>
                      <div className="col-6 col-md-3 mb-3">
                        <div className="text-center">
                          <i className="bi bi-graph-up text-success fs-1 mb-2"></i>
                          <h3 className="text-success">{Math.round(progress.stats?.average_score || 0)}%</h3>
                          <p className="text-muted mb-0">Average Score</p>
                        </div>
                      </div>
                      <div className="col-6 col-md-3 mb-3">
                        <div className="text-center">
                          <i className="bi bi-chat-dots text-info fs-1 mb-2"></i>
                          <h3 className="text-info">{progress.stats?.total_chat_sessions || 0}</h3>
                          <p className="text-muted mb-0">Chat Sessions</p>
                        </div>
                      </div>
                      <div className="col-6 col-md-3 mb-3">
                        <div className="text-center">
                          <i className="bi bi-file-earmark-pdf text-warning fs-1 mb-2"></i>
                          <h3 className="text-warning">{progress.stats?.total_pdfs || 0}</h3>
                          <p className="text-muted mb-0">PDFs Uploaded</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Strengths and Weaknesses */}
              <div className="col-12 col-md-6 mb-4">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title text-success">Your Strengths</h5>
                    {progress.strengths && progress.strengths.length > 0 ? (
                      <div className="list-group list-group-flush">
                        {progress.strengths.map((strength, index) => (
                          <div key={index} className="list-group-item d-flex justify-content-between align-items-center">
                            <div>
                              <h6 className="mb-1">{strength.topic}</h6>
                              <small className="text-muted">{Math.round(strength.strength_score)}% mastery</small>
                            </div>
                            <div className="progress" style={{ width: '100px', height: '8px' }}>
                              <div 
                                className="progress-bar bg-success" 
                                role="progressbar" 
                                style={{ width: `${strength.strength_score}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted">Complete more quizzes to identify your strengths!</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6 mb-4">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title text-danger">Areas for Improvement</h5>
                    {progress.weaknesses && progress.weaknesses.length > 0 ? (
                      <div className="list-group list-group-flush">
                        {progress.weaknesses.map((weakness, index) => (
                          <div key={index} className="list-group-item d-flex justify-content-between align-items-center">
                            <div>
                              <h6 className="mb-1">{weakness.topic}</h6>
                              <small className="text-muted">{Math.round(weakness.strength_score)}% mastery</small>
                            </div>
                            <div className="progress" style={{ width: '100px', height: '8px' }}>
                              <div 
                                className="progress-bar bg-danger" 
                                role="progressbar" 
                                style={{ width: `${weakness.strength_score}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted">Great job! No major weaknesses identified yet.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Topic Progress */}
              {progress.topicProgress && progress.topicProgress.length > 0 && (
                <div className="col-12 mb-4">
                  <div className="card">
                    <div className="card-body">
                      <h5 className="card-title">Topic-wise Progress</h5>
                      <div className="row">
                        {progress.topicProgress.map((topic, index) => (
                          <div className="col-12 col-sm-6 col-md-4 mb-3" key={index}>
                            <div className="card bg-light">
                              <div className="card-body">
                                <h6 className="card-title">{topic.topic}</h6>
                                <div className="mb-2">
                                  <div className="d-flex justify-content-between mb-1">
                                    <small className="text-muted">Mastery Level</small>
                                    <small>{Math.round(topic.strength_score)}%</small>
                                  </div>
                                  <div className="progress" style={{ height: '8px' }}>
                                    <div 
                                      className="progress-bar" 
                                      role="progressbar" 
                                      style={{ width: `${topic.strength_score}%` }}
                                    ></div>
                                  </div>
                                </div>
                                <div className="d-flex justify-content-between">
                                  <span className="badge bg-outline-secondary">{topic.total_quizzes} quizzes</span>
                                  <span className="badge bg-primary">{Math.round(topic.average_score)}% avg</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Recent Quiz Attempts */}
              {progress.recentAttempts && progress.recentAttempts.length > 0 && (
                <div className="col-12 mb-4">
                  <div className="card">
                    <div className="card-body">
                      <h5 className="card-title">Recent Quiz Attempts</h5>
                      <div className="list-group list-group-flush">
                        {progress.recentAttempts.map((attempt) => (
                          <div key={attempt.id} className="list-group-item d-flex justify-content-between align-items-center">
                            <div>
                              <h6 className="mb-1">{attempt.quiz_title}</h6>
                              <p className="mb-1 text-muted">{attempt.pdf_name}</p>
                              <small className="text-muted">
                                Score: {attempt.score}/{attempt.total_questions} 
                                ({Math.round((attempt.score/attempt.total_questions)*100)}%)
                              </small>
                            </div>
                            <span className="badge bg-outline-secondary">
                              {new Date(attempt.completed_at).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Study Recommendations */}
              <div className="col-12">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Study Recommendations</h5>
                    <div className="d-flex flex-column gap-3">
                      <div className="card bg-primary bg-opacity-10">
                        <div className="card-body">
                          <h6 className="card-title">📚 Continue Learning</h6>
                          <p className="card-text text-muted mb-0">
                            Keep taking quizzes and engaging with your course materials to maintain your progress.
                          </p>
                        </div>
                      </div>
                      
                      {progress.weaknesses && progress.weaknesses.length > 0 && (
                        <div className="card bg-warning bg-opacity-10">
                          <div className="card-body">
                            <h6 className="card-title">🎯 Focus Areas</h6>
                            <p className="card-text text-muted mb-0">
                              Consider reviewing topics where you scored lower: {progress.weaknesses.map(w => w.topic).join(', ')}
                            </p>
                          </div>
                        </div>
                      )}
                      
                      <div className="card bg-success bg-opacity-10">
                        <div className="card-body">
                          <h6 className="card-title">💬 Use Chat Feature</h6>
                          <p className="card-text text-muted mb-0">
                            Ask questions about difficult concepts using the chat feature for personalized help.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="alert alert-info" role="alert">
              No progress data available yet. Start by taking quizzes to track your learning progress!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Progress;
