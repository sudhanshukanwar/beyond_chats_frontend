import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
    navigate('/login');
  };

  const menuItems = [
    { text: 'Dashboard', icon: 'bi-speedometer2', path: '/dashboard' },
    { text: 'PDFs', icon: 'bi-file-earmark-pdf', path: '/pdfs' },
    { text: 'Quiz Generator', icon: 'bi-question-circle', path: '/quiz/generate' },
    { text: 'Chat', icon: 'bi-chat-dots', path: '/chat' },
    { text: 'Progress', icon: 'bi-graph-up', path: '/progress' },
    { text: 'YouTube', icon: 'bi-youtube', path: '/youtube' },
  ];

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <div className={`bg-dark text-white position-fixed h-100 d-none d-md-block ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`} 
           style={{ width: '250px', zIndex: 1000, transition: 'all 0.3s' }}>
        <div className="p-3">
          <h5 className="mb-0">BeyondChats</h5>
        </div>
        <hr className="my-0" />
        <nav className="nav flex-column p-3">
          {menuItems.map((item) => (
            <button
              key={item.text}
              className={`btn btn-link text-white text-start p-2 mb-1 ${
                location.pathname.startsWith(item.path) ? 'bg-primary' : ''
              }`}
              onClick={() => {
                navigate(item.path);
                setSidebarOpen(false);
              }}
              style={{ textDecoration: 'none' }}
            >
              <i className={`${item.icon} me-2`}></i>
              {item.text}
            </button>
          ))}
        </nav>
      </div>

      {/* Mobile Sidebar */}
      <div className={`bg-dark text-white position-fixed h-100 d-md-none ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`} 
           style={{ width: '250px', zIndex: 1000, transition: 'all 0.3s' }}>
        <div className="p-3">
          <h5 className="mb-0">BeyondChats</h5>
        </div>
        <hr className="my-0" />
        <nav className="nav flex-column p-3">
          {menuItems.map((item) => (
            <button
              key={item.text}
              className={`btn btn-link text-white text-start p-2 mb-1 ${
                location.pathname.startsWith(item.path) ? 'bg-primary' : ''
              }`}
              onClick={() => {
                navigate(item.path);
                setSidebarOpen(false);
              }}
              style={{ textDecoration: 'none' }}
            >
              <i className={`${item.icon} me-2`}></i>
              {item.text}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1" style={{ marginLeft: '250px' }}>
        {/* Top Navigation */}
        <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
          <div className="container-fluid">
            <button
              className="btn btn-outline-light d-md-none me-2"
              onClick={handleSidebarToggle}
            >
              <i className="bi bi-list"></i>
            </button>
            <span className="navbar-brand mb-0 h1">Educational Learning Platform</span>
            
            <div className="navbar-nav ms-auto">
              <div className="nav-item dropdown">
                <button
                  className="btn btn-outline-light dropdown-toggle"
                  onClick={() => setShowDropdown(!showDropdown)}
                >
                  <i className="bi bi-person-circle me-2"></i>
                  Welcome, {user?.username}
                </button>
                {showDropdown && (
                  <div className="dropdown-menu dropdown-menu-end show">
                    <button className="dropdown-item" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2"></i>Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </nav>

        {/* Page Content */}
        <main className="p-4">
          <Outlet />
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-md-none"
          style={{ zIndex: 999 }}
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      <style jsx>{`
        @media (max-width: 767.98px) {
          .sidebar-closed {
            transform: translateX(-100%);
          }
          .sidebar-open {
            transform: translateX(0);
          }
          .flex-grow-1 {
            margin-left: 0 !important;
          }
        }
        @media (min-width: 768px) {
          .sidebar-closed {
            transform: translateX(0);
          }
          .sidebar-open {
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
};

export default Layout;
