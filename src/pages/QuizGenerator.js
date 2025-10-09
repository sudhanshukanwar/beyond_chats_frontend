import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useGetAllPDFsQuery } from '../store/slices/pdfApi';
import { useGenerateQuizMutation } from '../store/slices/quizApi';

const QuizGenerator = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [pdfs, setPdfs] = useState([]);
  const [selectedPdf, setSelectedPdf] = useState('');
  const [quizType, setQuizType] = useState('MCQ');
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generatedQuiz, setGeneratedQuiz] = useState(null);
  const { data: pdfsData } = useGetAllPDFsQuery();
  const [generateQuizReq] = useGenerateQuizMutation();

  useEffect(() => {
    if (pdfsData?.pdfs) setPdfs(pdfsData.pdfs);

    // Set PDF from URL parameter if available
    const pdfId = searchParams.get('pdfId');
    if (pdfId) {
      setSelectedPdf(pdfId);
    }
  }, [searchParams, pdfsData]);

  const handleGenerateQuiz = async () => {
    if (!selectedPdf) {
      setError('Please select a PDF');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const res = await generateQuizReq({
        pdfId: selectedPdf,
        quizType,
        numQuestions,
        difficulty,
      }).unwrap();
      setGeneratedQuiz(res.quiz);
    } catch (error) {
      console.error('Error generating quiz:', error);
      setError('Failed to generate quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartQuiz = () => {
    if (generatedQuiz) {
      navigate(`/quiz/${generatedQuiz.id}`);
    }
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const quizTypes = [
    { value: 'MCQ', label: 'Multiple Choice Questions' },
    { value: 'SAQ', label: 'Short Answer Questions' },
    { value: 'LAQ', label: 'Long Answer Questions' },
    { value: 'MIXED', label: 'Mixed Question Types' }
  ];

  const difficulties = [
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' }
  ];

  // Format option text: avoid duplicating leading labels like "A. " if already present
  const renderOptionWithLabel = (option, optIndex) => {
    const alreadyLabeledPattern = /^[A-Da-d][\.\)\-]\s/; // e.g., "A. ", "b) ", "C- "
    if (alreadyLabeledPattern.test(option)) {
      return option; // option already includes its own label
    }
    return `${String.fromCharCode(65 + optIndex)}. ${option}`;
  };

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

          <h2 className="mb-3">Generate Quiz</h2>
          <p className="text-muted mb-4">
            Create a personalized quiz from your course materials to test your understanding.
          </p>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <div className="row">
            {/* Quiz Configuration */}
            <div className="col-12 col-md-6 mb-4">
              <div className="card">
                <div className="card-body">
                  <h5 className="card-title">Quiz Configuration</h5>

                  <div className="d-flex flex-column gap-3">
                    {/* PDF Selection */}
                    <div>
                      <label htmlFor="pdfSelect" className="form-label">Select PDF</label>
                      <select
                        id="pdfSelect"
                        className="form-select"
                        value={selectedPdf}
                        onChange={(e) => setSelectedPdf(e.target.value)}
                      >
                        <option value="">Choose a PDF...</option>
                        {pdfs.map((pdf) => (
                          <option key={pdf.id} value={pdf.id}>
                            {pdf.original_name} ({(pdf.file_size / 1024 / 1024).toFixed(2)} MB
                            {pdf.is_seeded && ' • Sample Content'})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Quiz Type */}
                    <div>
                      <label htmlFor="quizType" className="form-label">Quiz Type</label>
                      <select
                        id="quizType"
                        className="form-select"
                        value={quizType}
                        onChange={(e) => setQuizType(e.target.value)}
                      >
                        {quizTypes.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Number of Questions */}
                    <div>
                      <label htmlFor="numQuestions" className="form-label">Number of Questions</label>
                      <input
                        id="numQuestions"
                        type="number"
                        className="form-control"
                        value={numQuestions}
                        onChange={(e) => setNumQuestions(parseInt(e.target.value) || 5)}
                        min="1"
                        max="20"
                      />
                    </div>

                    {/* Difficulty */}
                    <div>
                      <label htmlFor="difficulty" className="form-label">Difficulty</label>
                      <select
                        id="difficulty"
                        className="form-select"
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                      >
                        {difficulties.map((diff) => (
                          <option key={diff.value} value={diff.value}>
                            {diff.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      className="btn btn-primary btn-lg"
                      onClick={handleGenerateQuiz}
                      disabled={loading || !selectedPdf}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Generating Quiz...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-question-circle me-2"></i>Generate Quiz
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Generated Quiz Preview */}
            <div className="col-12 col-md-6 mb-4">
              <div className="card">
                <div className="card-body">
                  <h5 className="card-title">Quiz Preview</h5>

                  {generatedQuiz ? (
                    <div>
                      <div className="card bg-light mb-3">
                        <div className="card-body">
                          <h6 className="card-title">{generatedQuiz.title}</h6>
                          <div className="d-flex gap-2 mb-3">
                            <span className="badge bg-primary">{generatedQuiz.type}</span>
                            <span className="badge bg-outline-secondary">
                              {generatedQuiz.totalQuestions} questions
                            </span>
                          </div>
                          <p className="card-text text-muted mb-3">
                            Quiz generated successfully! Click below to start taking the quiz.
                          </p>
                          <button
                            className="btn btn-success w-100"
                            onClick={handleStartQuiz}
                          >
                            <i className="bi bi-play me-2"></i>Start Quiz
                          </button>
                        </div>
                      </div>

                      <h6 className="mb-3">Sample Questions:</h6>
                      {generatedQuiz.questions.slice(0, 2).map((question, index) => (
                        <div key={index} className="mb-3">
                          <p className="fw-medium mb-2">
                            {index + 1}. {question.question}
                          </p>
                          {question.options && (
                            <div className="ms-3">
                              {question.options.map((option, optIndex) => (
                                <small key={optIndex} className="text-muted d-block">
                                  {renderOptionWithLabel(option, optIndex)}
                                </small>
                              ))}
                            </div>
                          )}
                          {index < 1 && <hr />}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-5">
                      <i className="bi bi-question-circle display-1 text-muted mb-3"></i>
                      <p className="text-muted">
                        Configure your quiz settings and click "Generate Quiz" to create a personalized quiz from your selected PDF.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizGenerator;
