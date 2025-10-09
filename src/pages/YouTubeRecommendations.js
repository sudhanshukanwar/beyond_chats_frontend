import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetRecommendationsQuery, useSearchVideosQuery } from '../store/slices/youtubeApi';
import { useGetPDFQuery } from '../store/slices/pdfApi';

const YouTubeRecommendations = () => {
  const { pdfId } = useParams();
  const navigate = useNavigate();
  
  const [recommendations, setRecommendations] = useState([]);
  const [pdf, setPdf] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const { data: recData, isLoading: recLoading, isError: recError } = useGetRecommendationsQuery({ pdfId }, { skip: !pdfId });
  const { data: pdfData } = useGetPDFQuery(pdfId, { skip: !pdfId });

  useEffect(() => {
    if (recData?.recommendations) setRecommendations(recData.recommendations);
    if (pdfData?.pdf) setPdf(pdfData.pdf);
    if (recError) setError('Failed to load YouTube recommendations');
    setLoading(recLoading && pdfId); // Only show loading if we have a pdfId and it's loading
  }, [recData, pdfData, recError, recLoading, pdfId]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    try {
      setSearching(true);
      // simple one-off fetch using the hook's baseQuery is not trivial; mimic via fetch
      const qs = encodeURIComponent(searchQuery);
      const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/youtube/search?q=${qs}`);
      const data = await res.json();
      setSearchResults(data.videos || []);
    } catch (error) {
      console.error('Error searching videos:', error);
      setError('Failed to search videos');
    } finally {
      setSearching(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleVideoClick = (videoId) => {
    window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank');
  };

  const formatDuration = (duration) => {
    if (!duration) return 'Unknown';
    // YouTube duration is in ISO 8601 format (PT4M13S)
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return duration;
    
    const hours = parseInt(match[1] || 0);
    const minutes = parseInt(match[2] || 0);
    const seconds = parseInt(match[3] || 0);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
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

          <h2 className="mb-3">YouTube Recommendations</h2>
          
          {pdf && (
            <div className="mb-4">
              <p className="text-muted mb-2">
                Educational videos related to: <strong>{pdf.original_name}</strong>
              </p>
              {recLoading ? (
                <div className="alert alert-info" role="alert">
                  <div className="d-flex align-items-center">
                    <div className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></div>
                    <div>
                      <strong>AI is analyzing your PDF content...</strong>
                      <br />
                      <small className="text-muted">Generating intelligent search query</small>
                    </div>
                  </div>
                </div>
              ) : recData?.searchQuery ? (
                <div className="alert alert-info" role="alert">
                  <div className="d-flex align-items-center">
                    <i className="bi bi-robot me-2"></i>
                    <div>
                      <strong>AI-Generated Search Query:</strong>
                      <br />
                      <code className="text-primary">{recData.searchQuery}</code>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {!pdfId && (
            <div className="alert alert-info mb-4" role="alert">
              <h5 className="alert-heading">📚 Select a PDF to get AI recommendations</h5>
              <p className="mb-3">
                To get personalized YouTube video recommendations based on your PDF content, please:
              </p>
              <ol className="mb-3">
                <li>Go to the <strong>PDFs</strong> section to view your uploaded documents</li>
                <li>Click on a PDF to open it</li>
                <li>Use the "YouTube Recommendations" button to get AI-curated educational videos</li>
              </ol>
              <button 
                className="btn btn-primary mb-3"
                onClick={() => navigate('/pdfs')}
              >
                <i className="bi bi-file-earmark-pdf me-2"></i>Go to PDFs
              </button>
              <p className="mb-0">
                Alternatively, you can search for educational videos using the search feature below.
              </p>
            </div>
          )}

          {/* Search Section */}
          <div className="card mb-4">
            <div className="card-body">
              <h5 className="card-title">Search for More Videos</h5>
              <div className="d-flex gap-2">
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search for educational videos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                  />
                </div>
                <button
                  className="btn btn-primary"
                  onClick={handleSearch}
                  disabled={searching || !searchQuery.trim()}
                >
                  {searching ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Searching...
                    </>
                  ) : (
                    'Search'
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="mb-4">
              <h5 className="mb-3">Search Results</h5>
              <div className="row">
                {searchResults.map((video) => (
                  <div className="col-12 col-sm-6 col-md-4 mb-3" key={video.id}>
                    <div className="card h-100" style={{ cursor: 'pointer' }} onClick={() => handleVideoClick(video.id)}>
                      <img 
                        src={video.thumbnail} 
                        className="card-img-top" 
                        alt={video.title}
                        style={{ height: '140px', objectFit: 'cover' }}
                      />
                      <div className="card-body d-flex flex-column">
                        <h6 className="card-title text-truncate">{video.title}</h6>
                        <p className="text-muted small mb-2">{video.channelTitle}</p>
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <i className="bi bi-clock text-muted"></i>
                          <small className="text-muted">{formatDuration(video.duration)}</small>
                          <small className="text-muted">• {formatDate(video.publishedAt)}</small>
                        </div>
                        <button
                          className="btn btn-sm btn-primary mt-auto"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleVideoClick(video.id);
                          }}
                        >
                          <i className="bi bi-play me-1"></i>Watch
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Recommendations */}
          {pdfId && (
            <>
              <h5 className="mb-3">AI-Recommended Videos</h5>
              
              {recommendations.length > 0 ? (
            <div className="row">
              {recommendations.map((video) => (
                <div className="col-12 col-sm-6 col-md-4 mb-3" key={video.id}>
                  <div className="card h-100" style={{ cursor: 'pointer' }} onClick={() => handleVideoClick(video.id)}>
                    <img 
                      src={video.thumbnail} 
                      className="card-img-top" 
                      alt={video.title}
                      style={{ height: '140px', objectFit: 'cover' }}
                    />
                    <div className="card-body d-flex flex-column">
                      <h6 className="card-title text-truncate">{video.title}</h6>
                      <p className="text-muted small mb-2">{video.channelTitle}</p>
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <i className="bi bi-clock text-muted"></i>
                        <small className="text-muted">{formatDuration(video.duration)}</small>
                        <small className="text-muted">• {formatDate(video.publishedAt)}</small>
                      </div>
                      {video.relevanceScore && (
                        <span className="badge bg-primary mb-2">
                          {Math.round(video.relevanceScore * 100)}% relevant
                        </span>
                      )}
                      <div className="d-flex gap-2 mt-auto">
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleVideoClick(video.id);
                          }}
                        >
                          <i className="bi bi-play me-1"></i>Watch
                        </button>
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleVideoClick(video.id);
                          }}
                        >
                          <i className="bi bi-box-arrow-up-right me-1"></i>Open
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
                <div className="alert alert-info" role="alert">
                  No recommendations available. Try searching for specific topics related to your course material.
                </div>
              )}
            </>
          )}

          {/* Study Tips */}
          <div className="card mt-4">
            <div className="card-body">
              <h5 className="card-title">📚 Study Tips</h5>
              <ul className="list-unstyled mb-0">
                <li className="mb-2">• Watch videos at 1.25x or 1.5x speed to save time while maintaining comprehension</li>
                <li className="mb-2">• Take notes while watching to reinforce learning</li>
                <li className="mb-2">• Pause and rewind difficult sections to ensure understanding</li>
                <li className="mb-2">• Use the chat feature to ask questions about concepts from the videos</li>
                <li className="mb-0">• Create quizzes based on video content to test your understanding</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default YouTubeRecommendations;
