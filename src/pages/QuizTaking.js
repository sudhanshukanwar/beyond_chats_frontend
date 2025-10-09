import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetQuizQuery, useSubmitQuizMutation } from '../store/slices/quizApi';
import { useUpdateProgressMutation } from '../store/slices/progressApi';

const QuizTaking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  const { data: quizData, isLoading: quizLoading, isError: quizError } = useGetQuizQuery(id);
  const [submitQuizReq] = useSubmitQuizMutation();
  const [updateProgressReq] = useUpdateProgressMutation();

  useEffect(() => {
    if (quizData?.quiz) {
      setQuiz(quizData.quiz);
      setAnswers(new Array(quizData.quiz.questions.length).fill(''));
    }
  }, [quizData]);

  useEffect(() => {
    if (quizError) setError('Failed to load quiz');
  }, [quizError]);

  const handleAnswerChange = (questionIndex, answer) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const res = await submitQuizReq({ id, answers }).unwrap();
      setResult(res.attempt);
      setSubmitted(true);

      if (quiz?.pdf_id) {
        await updateProgressReq({
          quizId: id,
          score: res.attempt.score,
          totalQuestions: res.attempt.totalQuestions,
          topics: ['General'],
        }).unwrap();
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
      setError('Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleRetakeQuiz = () => {
    setSubmitted(false);
    setResult(null);
    setCurrentQuestion(0);
    setAnswers(new Array(quiz.questions.length).fill(''));
  };

  // Format option text: avoid duplicating leading labels like "A. " if already present
  const renderOptionWithLabel = (option, optIndex) => {
    const alreadyLabeledPattern = /^[A-Da-d][\.|\)\-]\s/; // e.g., "A. ", "b) ", "C- "
    if (alreadyLabeledPattern.test(option)) {
      return option; // option already includes its own label
    }
    return `${String.fromCharCode(65 + optIndex)}. ${option}`;
  };

  // Remove any existing leading label like "A. ", "b) ", "C- " from option text
  const stripLeadingLabel = (text) => {
    if (typeof text !== 'string') return text;
    return text.replace(/^[A-Da-d][\.|\)\-]\s+/, '');
  };

  // Render an answer for results view using either new MCQ fields or legacy fields
  const formatResultAnswer = (qr, kind, questionIndex) => {
    const indexField = kind === 'user' ? 'userAnswerIndex' : 'correctAnswerIndex';
    const textField = kind === 'user' ? 'userAnswerText' : 'correctAnswerText';

    if (qr[indexField] !== undefined && qr[textField] !== undefined) {
      const idx = qr[indexField];
      const text = stripLeadingLabel(qr[textField]);
      const label = typeof idx === 'number' && idx >= 0 ? `${String.fromCharCode(65 + idx)}. ` : '';
      return `${label}${text}`;
    }

    // If only a numeric index is present in legacy fields, map to option text from quiz
    const legacy = qr[kind === 'user' ? 'userAnswer' : 'correctAnswer'];
    if (typeof legacy === 'number' && quiz && quiz.questions && quiz.questions[questionIndex]) {
      const opts = quiz.questions[questionIndex].options || [];
      const idx = legacy;
      const text = stripLeadingLabel(opts[idx]);
      if (text !== undefined) {
        return `${String.fromCharCode(65 + idx)}. ${text}`;
      }
    }

    return legacy;
  };

  if (quizLoading) {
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

  if (!quiz) {
    return (
      <div className="container-fluid py-4">
        <div className="alert alert-danger" role="alert">
          Quiz not found
        </div>
      </div>
    );
  }

  const currentQ = quiz.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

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

          <h2 className="mb-3">{quiz.title}</h2>

          {/* Progress */}
          <div className="mb-4">
            <div className="d-flex justify-content-between mb-2">
              <small className="text-muted">
                Question {currentQuestion + 1} of {quiz.questions.length}
              </small>
              <small className="text-muted">
                {Math.round(progress)}% Complete
              </small>
            </div>
            <div className="progress">
              <div 
                className="progress-bar" 
                role="progressbar" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {/* Question Stepper */}
          <div className="mb-4">
            <div className="d-flex justify-content-center">
              {quiz.questions.map((_, index) => (
                <div key={index} className="d-flex align-items-center">
                  <div 
                    className={`rounded-circle d-flex align-items-center justify-content-center me-2 ${
                      index <= currentQuestion ? 'bg-primary text-white' : 'bg-light text-muted'
                    }`}
                    style={{ width: '30px', height: '30px', fontSize: '12px' }}
                  >
                    {answers[index] ? <i className="bi bi-check"></i> : index + 1}
                  </div>
                  {index < quiz.questions.length - 1 && (
                    <div 
                      className={`me-2 ${index < currentQuestion ? 'bg-primary' : 'bg-light'}`}
                      style={{ width: '20px', height: '2px' }}
                    ></div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {!submitted ? (
            <div className="card">
              <div className="card-body">
                {/* Question */}
                <h5 className="mb-4">
                  {currentQuestion + 1}. {currentQ.question}
                </h5>

                <hr className="my-4" />

                {/* Answer Options */}
                <div className="mb-4">
                  {currentQ.type === 'MCQ' || currentQ.options ? (
                    <div className="form-group">
                      {currentQ.options.map((option, index) => (
                        <div key={index} className="form-check mb-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name={`question_${currentQuestion}`}
                            id={`option_${currentQuestion}_${index}`}
                            value={index.toString()}
                            checked={answers[currentQuestion] === index.toString()}
                            onChange={(e) => handleAnswerChange(currentQuestion, e.target.value)}
                          />
                          <label className="form-check-label" htmlFor={`option_${currentQuestion}_${index}`}>
                            {renderOptionWithLabel(option, index)}
                          </label>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <textarea
                      className="form-control"
                      rows={currentQ.type === 'LAQ' ? 6 : 3}
                      placeholder={
                        currentQ.type === 'LAQ' 
                          ? 'Provide a detailed answer...' 
                          : 'Provide a brief answer...'
                      }
                      value={answers[currentQuestion] || ''}
                      onChange={(e) => handleAnswerChange(currentQuestion, e.target.value)}
                    />
                  )}
                </div>

                {/* Navigation */}
                <div className="d-flex justify-content-between">
                  <button
                    className="btn btn-outline-secondary"
                    onClick={handlePrevious}
                    disabled={currentQuestion === 0}
                  >
                    Previous
                  </button>

                  <div className="d-flex gap-2">
                    {currentQuestion === quiz.questions.length - 1 ? (
                      <button
                        className="btn btn-primary"
                        onClick={handleSubmit}
                        disabled={submitting}
                      >
                        {submitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Submitting...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-send me-2"></i>Submit Quiz
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        className="btn btn-primary"
                        onClick={handleNext}
                      >
                        Next
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Quiz Results */
            <div className="card">
              <div className="card-body">
                <h4 className="text-primary mb-4">Quiz Completed!</h4>

                <div className="card bg-light mb-4">
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6 className="mb-0">Your Score</h6>
                      <span className="badge bg-primary fs-6">
                        {result.score}/{result.totalQuestions}
                      </span>
                    </div>
                    <h2 className="text-primary mb-3">{result.percentage}%</h2>
                    <div className="progress" style={{ height: '8px' }}>
                      <div 
                        className="progress-bar" 
                        role="progressbar" 
                        style={{ width: `${result.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <h5 className="mb-3">Question Review</h5>

                {result.results.map((questionResult, index) => (
                  <div key={index} className="card mb-3">
                    <div className="card-body">
                      <h6 className="mb-3">
                        {index + 1}. {questionResult.question}
                      </h6>
                      
                      <div className="mb-3">
                        <p className="text-muted mb-1">
                          <strong>Your Answer:</strong> {formatResultAnswer(questionResult, 'user', index) || 'No answer provided'}
                        </p>
                        <p className="text-muted mb-0">
                          <strong>Correct Answer:</strong> {formatResultAnswer(questionResult, 'correct', index)}
                        </p>
                      </div>

                      <div className="mb-2">
                        <span className={`badge ${questionResult.isCorrect ? 'bg-success' : 'bg-danger'}`}>
                          {questionResult.isCorrect ? 'Correct' : 'Incorrect'}
                        </span>
                      </div>

                      {questionResult.explanation && (
                        <div className="alert alert-info mt-3">
                          <strong>Explanation:</strong> {questionResult.explanation}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                <div className="d-flex gap-2 mt-4">
                  <button
                    className="btn btn-primary"
                    onClick={handleRetakeQuiz}
                  >
                    Retake Quiz
                  </button>
                  <button
                    className="btn btn-outline-secondary"
                    onClick={handleBackToDashboard}
                  >
                    Back to Dashboard
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizTaking;
