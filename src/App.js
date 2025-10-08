import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PDFViewer from './pages/PDFViewer';
import QuizGenerator from './pages/QuizGenerator';
import QuizTaking from './pages/QuizTaking';
import Chat from './pages/Chat';
import Progress from './pages/Progress';
import YouTubeRecommendations from './pages/YouTubeRecommendations';
import PDFsList from './pages/PDFsList';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  return !isAuthenticated ? children : <Navigate to="/dashboard" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } />
          <Route path="/register" element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          } />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/dashboard" />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="pdfs" element={<PDFsList />} />
            <Route path="pdf/:id" element={<PDFViewer />} />
            <Route path="quiz/generate" element={<QuizGenerator />} />
            <Route path="quiz/:id" element={<QuizTaking />} />
            <Route path="chat" element={<Chat />} />
            <Route path="progress" element={<Progress />} />
            <Route path="youtube" element={<YouTubeRecommendations />} />
            <Route path="youtube/:pdfId" element={<YouTubeRecommendations />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
