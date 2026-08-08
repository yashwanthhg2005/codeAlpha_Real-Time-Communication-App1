import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MeetingProvider, useMeeting } from './context/MeetingContext';

// Import CSS
import './styles/index.css';

// Import Pages
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import CreateMeeting from './pages/CreateMeeting';
import JoinMeeting from './pages/JoinMeeting';
import MeetingRoom from './pages/MeetingRoom';
import SecurityPage from './pages/SecurityPage';
import SettingsPage from './pages/SettingsPage';
import Sidebar from './components/Sidebar';

// Import Secondary views
import {
  ContactsView,
  FilesView,
  WhiteboardsView,
  MeetingsView,
  HelpView
} from './pages/SecondaryViews';

// Sidebar layout wrapper for dashboard pages
const DashboardLayoutWrapper = ({ children, activePage, onSetActivePage, onNavigate }) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  return (
    <div className="dashboard-layout">
      {/* Sidebar navigation */}
      <Sidebar
        activePage={activePage}
        onPageChange={(page) => {
          onSetActivePage(page);
          if (page === 'dashboard') onNavigate('dashboard');
          if (page === 'security') onNavigate('security');
          if (page === 'settings') onNavigate('settings');
        }}
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
      />
      <div className="dashboard-main">
        {/* Simple top navbar back button */}
        <header className="glass-panel" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '1.25rem 2rem',
          borderTop: 'none',
          borderLeft: 'none',
          borderRight: 'none',
          textAlign: 'left'
        }}>
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>
            {activePage.charAt(0).toUpperCase() + activePage.slice(1)}
          </h2>
        </header>
        <div className="dashboard-content">
          {children}
        </div>
      </div>
    </div>
  );
};

// Internal router component containing context subscriptions
const AppContent = () => {
  const { user, loading } = useAuth();
  const { activeMeeting } = useMeeting();

  // Navigation pages: 'landing' | 'auth' | 'dashboard' | 'create-meeting' | 'join-meeting' | 'meeting-room' | 'security' | 'settings'
  const [currentPage, setCurrentPage] = useState('landing');
  
  // Dashboard active sub-sections: 'dashboard' | 'meetings' | 'contacts' | 'files' | 'whiteboards' | 'security' | 'settings' | 'help'
  const [activePage, setActivePage] = useState('dashboard');

  // Handle direct url room parameter (support e.g. localhost:5173/?room=123-456-789)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      sessionStorage.setItem('connectsphere-join-id', roomParam);
      setCurrentPage('join-meeting');
    }
  }, []);

  // Handle route guards
  useEffect(() => {
    if (!loading) {
      if (activeMeeting) {
        setCurrentPage('meeting-room');
      } else if (['dashboard', 'create-meeting', 'join-meeting', 'security', 'settings'].includes(currentPage) && !user) {
        // Redirect to auth if trying to access secure pages without session
        setCurrentPage('auth');
      }
    }
  }, [user, loading, activeMeeting, currentPage]);

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        width: '100vw',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        backgroundColor: '#0a0e1a',
        color: '#fff'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid var(--accent-primary)',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'pulse-glow 1s linear infinite'
        }} />
        <span style={{ fontSize: '0.9rem', color: '#9ca3af' }}>Loading ConnectSphere...</span>
      </div>
    );
  }

  // Render viewports
  switch (currentPage) {
    case 'landing':
      return <LandingPage onNavigate={setCurrentPage} />;
      
    case 'auth':
      return <AuthPage onNavigate={setCurrentPage} />;
      
    case 'meeting-room':
      return <MeetingRoom onNavigate={setCurrentPage} />;
      
    case 'create-meeting':
      return (
        <CreateMeeting
          onNavigate={setCurrentPage}
          activePage={activePage}
          onSetActivePage={(page) => {
            setActivePage(page);
            setCurrentPage('dashboard');
          }}
        />
      );
      
    case 'join-meeting':
      return (
        <JoinMeeting
          onNavigate={setCurrentPage}
          activePage={activePage}
          onSetActivePage={(page) => {
            setActivePage(page);
            setCurrentPage('dashboard');
          }}
        />
      );
      
    case 'security':
      return (
        <SecurityPage
          onNavigate={setCurrentPage}
          activePage="security"
          onSetActivePage={(page) => {
            setActivePage(page);
            if (page === 'dashboard') setCurrentPage('dashboard');
            if (page === 'settings') setCurrentPage('settings');
          }}
        />
      );
      
    case 'settings':
      return (
        <SettingsPage
          onNavigate={setCurrentPage}
          activePage="settings"
          onSetActivePage={(page) => {
            setActivePage(page);
            if (page === 'dashboard') setCurrentPage('dashboard');
            if (page === 'security') setCurrentPage('security');
          }}
        />
      );

    case 'dashboard':
    default:
      if (activePage === 'dashboard') {
        return (
          <Dashboard
            onNavigate={setCurrentPage}
            activePage={activePage}
            onSetActivePage={setActivePage}
          />
        );
      }
      
      // Secondary view renders inside Sidebar layouts
      let RenderedView = null;
      if (activePage === 'meetings') RenderedView = <MeetingsView onNavigate={setCurrentPage} />;
      if (activePage === 'contacts') RenderedView = <ContactsView />;
      if (activePage === 'files') RenderedView = <FilesView />;
      if (activePage === 'whiteboards') RenderedView = <WhiteboardsView onNavigate={setCurrentPage} />;
      if (activePage === 'help') RenderedView = <HelpView />;

      return (
        <div className="dashboard-layout">
          <Sidebar
            activePage={activePage}
            onPageChange={setActivePage}
          />
          <div className="dashboard-main">
            <header className="glass-panel" style={{
              display: 'flex',
              alignItems: 'center',
              padding: '1.25rem 2rem',
              borderTop: 'none',
              borderLeft: 'none',
              borderRight: 'none',
              zIndex: 100
            }}>
              <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', textTransform: 'capitalize' }}>
                {activePage}
              </h2>
            </header>
            <div className="dashboard-content">
              {RenderedView}
            </div>
          </div>
        </div>
      );
  }
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MeetingProvider>
          <AppContent />
        </MeetingProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
