import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useGetAllPDFsQuery } from '../store/slices/pdfApi';
import { 
  useCreateSessionMutation,
  useGetSessionsQuery,
  useGetMessagesQuery,
  useSendMessageMutation,
  useDeleteSessionMutation,
  useUpdateSessionTitleMutation,
} from '../store/slices/chatApi';

const Chat = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  // sessions loading from RTK Query
  const [error, setError] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pdfs, setPdfs] = useState([]);
  const [selectedPdf, setSelectedPdf] = useState('');
  
  const messagesEndRef = useRef(null);

  const { data: sessionsData, isLoading: sessionsLoading, refetch: refetchSessions } = useGetSessionsQuery();
  const [createSessionReq] = useCreateSessionMutation();
  const [sendMessageReq] = useSendMessageMutation();
  const [deleteSessionReq] = useDeleteSessionMutation();
  const [updateSessionTitleReq] = useUpdateSessionTitleMutation();
  const { data: pdfsData } = useGetAllPDFsQuery();
  const { data: messagesData, isFetching: messagesFetching, refetch: refetchMessages } = useGetMessagesQuery(
    currentSession?.id,
    { skip: !currentSession }
  );

  useEffect(() => {
    // initialize pdf selection from query
    const pdfId = searchParams.get('pdfId');
    if (pdfId) setSelectedPdf(pdfId);
  }, [searchParams]);

  useEffect(() => {
    if (sessionsData?.sessions) {
      setSessions(sessionsData.sessions);
      if (!currentSession && sessionsData.sessions.length > 0) {
        setCurrentSession(sessionsData.sessions[0]);
      }
    }
  }, [sessionsData]);

  useEffect(() => {
    if (pdfsData?.pdfs) {
      setPdfs(pdfsData.pdfs);
    }
  }, [pdfsData]);

  useEffect(() => {
    if (messagesData?.messages) {
      setMessages(messagesData.messages);
    }
  }, [messagesData]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // sessionsLoading and messagesFetching already provided by hooks

  const createNewSession = async () => {
    try {
      const res = await createSessionReq('New Chat').unwrap();
      const newSession = res.session;
      setSessions(prev => [newSession, ...prev]);
      setCurrentSession(newSession);
      setMessages([]);
      setDrawerOpen(false);
      refetchSessions();
    } catch (error) {
      console.error('Error creating session:', error);
      setError('Failed to create new chat session');
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !currentSession) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: newMessage,
      created_at: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    setLoading(true);

    try {
      const res = await sendMessageReq({ sessionId: currentSession.id, message: newMessage, pdfId: selectedPdf || undefined }).unwrap();
      const assistantMessage = {
        id: res.response.id,
        role: 'assistant',
        content: res.response.content,
        citations: res.response.citations,
        created_at: res.response.created_at,
      };
      setMessages(prev => [...prev, assistantMessage]);
      refetchMessages();
    } catch (error) {
      console.error('Error sending message:', error);
      setError('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="d-flex" style={{ height: 'calc(100vh - 64px)' }}>
      {/* Chat Sessions Sidebar */}
      <div className={`bg-light border-end position-fixed h-100 ${drawerOpen ? 'sidebar-open' : 'sidebar-closed'}`} 
           style={{ width: '300px', zIndex: 1000, transition: 'all 0.3s' }}>
        <div className="p-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="mb-0">Chat Sessions</h6>
            <button className="btn btn-primary btn-sm" onClick={createNewSession}>
              <i className="bi bi-plus"></i>
            </button>
          </div>
          
          {sessionsLoading ? (
            <div className="d-flex justify-content-center">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="list-group list-group-flush">
              {sessions.map((session) => (
                <button
                  key={session.id}
                  className={`list-group-item list-group-item-action d-flex align-items-center ${
                    currentSession?.id === session.id ? 'active' : ''
                  }`}
                  onClick={() => {
                    setCurrentSession(session);
                    setDrawerOpen(false);
                  }}
                >
                  <div className="me-3">
                    <i className="bi bi-chat-dots fs-5"></i>
                  </div>
                  <div className="flex-grow-1 text-start">
                    <div className="fw-bold">{session.title}</div>
                    <small className="text-muted">{new Date(session.updated_at).toLocaleDateString()}</small>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-grow-1 d-flex flex-column" style={{ marginLeft: '300px' }}>
        {/* Chat Header */}
        <div className="bg-white border-bottom p-3 d-flex align-items-center">
          <button 
            className="btn btn-outline-secondary me-3 d-md-none"
            onClick={() => setDrawerOpen(true)}
          >
            <i className="bi bi-list"></i>
          </button>
          <h6 className="mb-0 flex-grow-1">
            {currentSession?.title || 'Select a chat session'}
          </h6>
          <button
            className="btn btn-outline-primary btn-sm"
            onClick={handleBackToDashboard}
          >
            <i className="bi bi-arrow-left me-1"></i>Dashboard
          </button>
        </div>

        {/* Messages */}
        <div className="flex-grow-1 overflow-auto p-3">
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {messages.length === 0 ? (
            <div className="text-center mt-5">
              <i className="bi bi-chat-dots display-1 text-muted mb-3"></i>
              <h5 className="text-muted mb-2">Start a conversation</h5>
              <p className="text-muted">
                Ask questions about your course materials or get help with your studies.
              </p>
            </div>
          ) : (
            <div className="list-group list-group-flush">
              {messages.map((message) => (
                <div key={message.id} className="list-group-item border-0 mb-3">
                  <div className="d-flex align-items-start">
                    <div className="me-3">
                      <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" 
                           style={{ width: '40px', height: '40px' }}>
                        <i className={`bi ${message.role === 'user' ? 'bi-person' : 'bi-robot'}`}></i>
                      </div>
                    </div>
                    <div className="flex-grow-1">
                      <div className="mb-2" style={{ whiteSpace: 'pre-wrap' }}>
                        {message.content}
                      </div>
                      
                      {(() => {
                        let citations = [];
                        try {
                          if (Array.isArray(message.citations)) {
                            citations = message.citations;
                          } else if (typeof message.citations === 'string' && message.citations.trim().length > 0) {
                            const parsed = JSON.parse(message.citations);
                            if (Array.isArray(parsed)) citations = parsed;
                          }
                        } catch (_) {}
                        return citations.length > 0 ? (
                          <div className="card bg-light mt-2">
                            <div className="card-body py-2">
                              <h6 className="card-title mb-2">Sources:</h6>
                              {citations.map((citation, index) => (
                                <small key={index} className="text-muted d-block">
                                  Page {citation.page}: {citation.text}
                                </small>
                              ))}
                            </div>
                          </div>
                        ) : null;
                      })()}
                    </div>
                  </div>
                  <small className="text-muted ms-5">
                    {new Date(message.created_at).toLocaleString()}
                  </small>
                </div>
              ))}
              {loading && (
                <div className="list-group-item border-0">
                  <div className="d-flex align-items-center ms-5">
                    <div className="spinner-border spinner-border-sm me-2" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <small className="text-muted">AI is thinking...</small>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Message Input */}
        <div className="bg-white border-top p-3">
          <div className="d-flex gap-2">
            <textarea
              className="form-control"
              rows="1"
              placeholder="Ask a question about your course materials..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading || !currentSession}
              style={{ resize: 'none' }}
            />
            <button
              className="btn btn-primary"
              onClick={sendMessage}
              disabled={loading || !newMessage.trim() || !currentSession}
            >
              <i className="bi bi-send"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {drawerOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-md-none"
          style={{ zIndex: 999 }}
          onClick={() => setDrawerOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default Chat;
