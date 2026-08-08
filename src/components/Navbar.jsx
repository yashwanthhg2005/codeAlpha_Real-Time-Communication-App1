import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Shield, Sun, Moon, Menu, X, ArrowRight, Video } from 'lucide-react';
import Button from './Button';

const Navbar = ({ onNavigate, onStartMeeting, onJoinMeeting }) => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Security', href: '#security' },
    { label: 'About', href: '#about' },
  ];

  const handleLinkClick = (href, page) => {
    setMobileMenuOpen(false);
    if (onNavigate) {
      if (href.startsWith('#')) {
        onNavigate('landing');
        setTimeout(() => {
          const element = document.querySelector(href);
          if (element) element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        onNavigate(page);
      }
    }
  };

  return (
    <nav className="glass-panel" style={{
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      borderTop: 'none',
      borderLeft: 'none',
      borderRight: 'none',
      transition: 'background var(--transition-normal)'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '1rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} onClick={() => handleLinkClick('#home', 'landing')}>
          <div style={{
            background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
            padding: '0.5rem',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            color: '#fff'
          }}>
            <Video size={20} />
          </div>
          <span style={{
            fontSize: '1.4rem',
            fontWeight: 700,
            fontFamily: 'var(--font-heading)',
            background: 'linear-gradient(135deg, var(--text-primary) 0%, var(--accent-primary) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>ConnectSphere</span>
        </div>

        {/* Desktop Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="nav-desktop-links">
          <div style={{ display: 'flex', gap: '1.5rem' }} className="nav-links-container">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.href);
                }}
                style={{
                  color: 'var(--text-secondary)',
                  textDecoration: 'none',
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  transition: 'color var(--transition-fast)'
                }}
                onMouseOver={(e) => e.target.style.color = 'var(--text-primary)'}
                onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}
              >
                {link.label}
              </a>
            ))}
          </div>

          <div style={{ height: '20px', width: '1px', background: 'var(--border-color)' }}></div>

          {/* Action buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {/* Theme switcher */}
            <button
              onClick={toggleTheme}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                padding: '0.5rem',
                display: 'flex',
                borderRadius: 'var(--radius-full)'
              }}
              onMouseOver={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
              onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {user ? (
              <Button onClick={() => onNavigate('dashboard')} variant="primary" icon={ArrowRight}>
                Dashboard
              </Button>
            ) : (
              <>
                <Button onClick={() => onNavigate('auth')} variant="outline">
                  Sign In
                </Button>
                <Button onClick={() => { onNavigate('auth'); sessionStorage.setItem('connectsphere-tab', 'signup'); }} variant="primary">
                  Sign Up
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Mobile menu toggle */}
        <div style={{ display: 'none', alignItems: 'center', gap: '0.5rem' }} className="nav-mobile-toggle">
          <button
            onClick={toggleTheme}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              padding: '0.5rem',
              display: 'flex'
            }}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              padding: '0.5rem',
              display: 'flex'
            }}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="glass-panel" style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          borderLeft: 'none',
          borderRight: 'none',
          borderBottom: '1px solid var(--border-color)',
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.href);
              }}
              style={{
                color: 'var(--text-secondary)',
                textDecoration: 'none',
                fontSize: '1.1rem',
                fontWeight: 500,
                padding: '0.5rem 0'
              }}
            >
              {link.label}
            </a>
          ))}
          <div style={{ height: '1px', background: 'var(--border-color)', width: '100%' }}></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {user ? (
              <Button onClick={() => { setMobileMenuOpen(false); onNavigate('dashboard'); }} variant="primary" style={{ width: '100%' }}>
                Go to Dashboard
              </Button>
            ) : (
              <>
                <Button onClick={() => { setMobileMenuOpen(false); onNavigate('auth'); }} variant="outline" style={{ width: '100%' }}>
                  Sign In
                </Button>
                <Button onClick={() => { setMobileMenuOpen(false); onNavigate('auth'); sessionStorage.setItem('connectsphere-tab', 'signup'); }} variant="primary" style={{ width: '100%' }}>
                  Create Account
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Embedded CSS for Navbar layout responsiveness */}
      <style>{`
        @media (max-width: 768px) {
          .nav-desktop-links {
            display: none !important;
          }
          .nav-mobile-toggle {
            display: flex !important;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
