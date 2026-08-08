import React from 'react';
import {
  Video,
  Tv,
  FolderOpen,
  Palette,
  MessageSquare,
  Lock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Users,
  Sparkles
} from 'lucide-react';
import Button from '../components/Button';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const LandingPage = ({ onNavigate }) => {
  const { user } = useAuth();

  const handleStartMeeting = () => {
    if (user) {
      onNavigate('dashboard');
      setTimeout(() => {
        // Toggle new meeting modal on dashboard
        window.dispatchEvent(new CustomEvent('connectsphere-open-new-meeting'));
      }, 100);
    } else {
      onNavigate('auth');
    }
  };

  const handleJoinMeeting = () => {
    if (user) {
      onNavigate('dashboard');
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('connectsphere-open-join-meeting'));
      }, 100);
    } else {
      onNavigate('auth');
    }
  };

  const features = [
    {
      icon: Video,
      title: 'HD Video Calling',
      desc: 'Crystal-clear audio and video streams with WebRTC peer infrastructure, running smoothly on any connection speed.',
    },
    {
      icon: Tv,
      title: 'Seamless Screen Sharing',
      desc: 'Broadcast your entire workspace, browser tabs, or individual app windows with single-click browser controls.',
    },
    {
      icon: FolderOpen,
      title: 'Secure File Transfer',
      desc: 'Share documents, images, slide decks, and compressed archives directly within your session securely.',
    },
    {
      icon: Palette,
      title: 'Collaborative Whiteboard',
      desc: 'Draw, sketch shapes, write text, and export concepts together in real-time on a shared interactive canvas.',
    },
    {
      icon: MessageSquare,
      title: 'Instant Chat Room',
      desc: 'Send fast text messages, emojis, and toggle announcement notices to make remote coordinate sessions engaging.',
    },
    {
      icon: Lock,
      title: 'End-to-End Privacy',
      desc: 'Protect conversations with encrypted peer streams and individual meeting entry codes.',
    },
  ];

  return (
    <div className="app-container" id="home">
      {/* Navigation Header */}
      <Navbar onNavigate={onNavigate} />

      {/* Hero Section */}
      <header style={{
        padding: '6rem 1.5rem 4rem',
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%',
        display: 'grid',
        gridTemplateColumns: '1.1fr 0.9fr',
        gap: '4rem',
        alignItems: 'center'
      }} className="hero-grid">
        {/* Left Side Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'left' }} className="hero-text">
          <div className="demo-mode-badge" style={{ width: 'max-content' }}>
            <Sparkles size={12} /> Live Interactive WebRTC App
          </div>
          <h1 style={{
            fontSize: '3.6rem',
            lineHeight: 1.15,
            fontWeight: 800,
            color: 'var(--text-primary)'
          }}>
            Connect. Collaborate. <br />
            <span className="gradient-text">Create Together.</span>
          </h1>
          <p style={{
            fontSize: '1.2rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            maxWidth: '520px'
          }}>
            Secure real-time video meetings with screen sharing, file collaboration, and an interactive whiteboard — all in one place.
          </p>
          
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }} className="hero-btns">
            <Button onClick={handleStartMeeting} variant="primary" icon={ArrowRight} style={{ padding: '0.9rem 2rem', fontSize: '1rem' }}>
              Start a Meeting
            </Button>
            <Button onClick={handleJoinMeeting} variant="secondary" style={{ padding: '0.9rem 2rem', fontSize: '1rem' }}>
              Join Meeting
            </Button>
          </div>

          {/* Social Proof */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '3rem', marginTop: '2rem' }} className="hero-proof">
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>100%</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Peer Encryption</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>0ms</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Server Lag</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>No Limits</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>On Collaboration</span>
            </div>
          </div>
        </div>

        {/* Right Side Video Mockup Layout */}
        <div style={{ position: 'relative' }} className="hero-mockup-wrapper">
          <div style={{
            position: 'absolute',
            top: '-15%',
            left: '-10%',
            width: '60%',
            height: '60%',
            background: 'radial-gradient(circle, rgba(99, 102, 241, 0.2) 0%, rgba(168, 85, 247, 0) 70%)',
            zIndex: -1
          }} />
          
          {/* Glass Mockup Box */}
          <div className="glass-panel" style={{
            borderRadius: 'var(--radius-lg)',
            padding: '1rem',
            boxShadow: 'var(--shadow-lg)',
            border: '1px solid var(--border-color)',
            overflow: 'hidden',
            backgroundColor: 'rgba(10,14,26,0.5)',
            transform: 'perspective(800px) rotateY(-5deg) rotateX(5deg)',
            transition: 'transform 0.5s ease'
          }} className="interactive-mockup">
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.75rem',
              aspectRatio: '16/10'
            }}>
              {/* Participant 1 */}
              <div style={{
                background: 'rgba(255,255,255,0.03)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                border: '1px solid rgba(255,255,255,0.05)'
              }}>
                <img
                  src="https://api.dicebear.com/7.x/adventurer/svg?seed=Sarah"
                  alt="Sarah"
                  style={{ width: '60px', height: '60px', borderRadius: '50%' }}
                />
                <span style={{
                  position: 'absolute',
                  bottom: '0.5rem',
                  left: '0.5rem',
                  fontSize: '0.7rem',
                  backgroundColor: 'rgba(0,0,0,0.6)',
                  padding: '0.1rem 0.4rem',
                  borderRadius: 'var(--radius-sm)',
                  color: '#fff'
                }}>Sarah J.</span>
              </div>
              {/* Participant 2 */}
              <div style={{
                background: 'rgba(255,255,255,0.03)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                border: '1px solid rgba(255,255,255,0.05)'
              }}>
                <img
                  src="https://api.dicebear.com/7.x/adventurer/svg?seed=David"
                  alt="David"
                  style={{ width: '60px', height: '60px', borderRadius: '50%' }}
                />
                <span style={{
                  position: 'absolute',
                  bottom: '0.5rem',
                  left: '0.5rem',
                  fontSize: '0.7rem',
                  backgroundColor: 'rgba(0,0,0,0.6)',
                  padding: '0.1rem 0.4rem',
                  borderRadius: 'var(--radius-sm)',
                  color: '#fff'
                }}>David M.</span>
              </div>
              {/* Screen Share Card */}
              <div style={{
                gridColumn: 'span 2',
                background: 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                border: '1px solid var(--accent-light)',
                position: 'relative'
              }}>
                <span style={{
                  fontSize: '0.7rem',
                  color: 'var(--accent-primary)',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  marginBottom: '0.5rem'
                }}>
                  <Tv size={10} /> Presentation Screen
                </span>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <div style={{ width: '20px', height: '20px', background: 'var(--accent-primary)', borderRadius: '4px' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                    <div style={{ width: '120px', height: '8px', background: 'var(--text-secondary)', borderRadius: 'var(--radius-full)' }} />
                    <div style={{ width: '80px', height: '6px', background: 'var(--text-muted)', borderRadius: 'var(--radius-full)', marginTop: '4px' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Features Grid Section */}
      <section id="features" style={{
        padding: '5rem 1.5rem',
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <h2 style={{ fontSize: '2.5rem', color: 'var(--text-primary)', marginBottom: '1rem' }}>
            Everything you need in <span className="gradient-text">One Place</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
            Ditch multiple application subscriptions. ConnectSphere combines video conferencing, screen sharing, file hosting, and whiteboarding in a single package.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2rem'
        }}>
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="glass-panel"
                style={{
                  padding: '2.25rem 2rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  textAlign: 'left',
                  transition: 'all var(--transition-normal)'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-6px)';
                  e.currentTarget.style.borderColor = 'var(--accent-primary)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.borderColor = 'var(--border-color)';
                }}
              >
                <div style={{
                  background: 'var(--accent-light)',
                  color: 'var(--accent-primary)',
                  width: '44px',
                  height: '44px',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.25rem'
                }}>
                  <Icon size={22} />
                </div>
                <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '0.75rem' }}>{feat.title}</h3>
                <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" style={{
        padding: '5rem 1.5rem',
        backgroundColor: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-color)',
        borderBottom: '1px solid var(--border-color)',
        width: '100%'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--text-primary)', marginBottom: '1rem' }}>
              How It Works
            </h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto' }}>
              Join secure meetings in three easy steps, no complex downloads required.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '3rem'
          }} className="how-it-works-grid">
            {[
              { step: '01', title: 'Create Account', desc: 'Sign up for free in seconds. Save your contact directories and meetings schedules.' },
              { step: '02', title: 'Host or Join Room', desc: 'Create a temporary room link with access codes, or input a share ID code to connect.' },
              { step: '03', title: 'Collaborate Live', desc: 'Present screen scopes, sketch ideas on the canvas whiteboard, and trade files on the fly.' }
            ].map((step, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
                <span className="gradient-text" style={{ fontSize: '3rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
                  {step.step}
                </span>
                <h3 style={{ fontSize: '1.3rem', color: 'var(--text-primary)' }}>{step.title}</h3>
                <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Page overview section */}
      <section id="security" style={{
        padding: '6rem 1.5rem',
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%',
        display: 'grid',
        gridTemplateColumns: '0.9fr 1.1fr',
        gap: '4rem',
        alignItems: 'center'
      }} className="security-grid">
        <div style={{ display: 'flex' }} className="security-img-panel">
          <div className="glass-panel" style={{
            padding: '2.5rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-color)',
            backgroundColor: 'rgba(10,14,26,0.3)',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
            textAlign: 'left'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <ShieldCheck size={28} style={{ color: 'var(--success)' }} />
              <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>Privacy & Security First</span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <CheckCircle2 size={16} style={{ color: 'var(--success)', marginTop: '2px', flexShrink: 0 }} />
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Protected Rooms with Custom Passwords</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <CheckCircle2 size={16} style={{ color: 'var(--success)', marginTop: '2px', flexShrink: 0 }} />
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Direct Peer-to-Peer Encryption streams via WebRTC</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <CheckCircle2 size={16} style={{ color: 'var(--success)', marginTop: '2px', flexShrink: 0 }} />
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Waiting Rooms & Host Access Permission Levels</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'left' }} className="security-text">
          <h2 style={{ fontSize: '2.5rem', color: 'var(--text-primary)', lineHeight: 1.2 }}>
            Your Data Security is <br />
            <span className="gradient-text">Our Top Priority</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.6 }}>
            ConnectSphere is built utilizing standard decentralized WebRTC network nodes. Video and audio feeds bypass servers completely, connecting clients directly. All chats, board sketch lines, and uploaded documents are stored in-memory during active sessions.
          </p>
          <Button onClick={() => onNavigate('security')} variant="outline" style={{ width: 'max-content' }}>
            Learn More About Security
          </Button>
        </div>
      </section>

      {/* About Section */}
      <section id="about" style={{
        padding: '5rem 1.5rem',
        backgroundColor: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-color)',
        width: '100%',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <h2 style={{ fontSize: '2.5rem', color: 'var(--text-primary)' }}>About ConnectSphere</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.7 }}>
            ConnectSphere is a modern virtual meeting workspace developed by a team passionate about remote collaboration. Our goal is to make professional virtual meetings accessible, beautiful, and secure. ConnectSphere is optimized for remote teams, educators, creative professionals, and individuals alike.
          </p>
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap', marginTop: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Users size={24} style={{ color: 'var(--accent-primary)', marginBottom: '0.5rem' }} />
              <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>10,000+</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Daily Users</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <CheckCircle2 size={24} style={{ color: 'var(--accent-primary)', marginBottom: '0.5rem' }} />
              <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>99.9%</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Uptime Track</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer copyright */}
      <footer style={{
        padding: '2.5rem 1.5rem',
        borderTop: '1px solid var(--border-color)',
        width: '100%',
        backgroundColor: 'var(--bg-primary)'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            © {new Date().getFullYear()} ConnectSphere Inc. All rights reserved.
          </span>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <a href="#security" onClick={(e) => { e.preventDefault(); onNavigate('security'); }} style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textDecoration: 'none' }}>Privacy Policy</a>
            <a href="#security" onClick={(e) => { e.preventDefault(); onNavigate('security'); }} style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textDecoration: 'none' }}>Terms of Service</a>
          </div>
        </div>
      </footer>

      {/* Embedded CSS for hero grid responsiveness */}
      <style>{`
        .hero-mockup-wrapper {
          perspective: 1000px;
        }
        @media (max-width: 992px) {
          .hero-grid {
            grid-template-columns: 1fr !important;
            gap: 3rem !important;
            padding-top: 4rem !important;
          }
          .hero-text {
            align-items: center;
            text-align: center !important;
          }
          .hero-proof {
            justify-content: center;
          }
          .security-grid {
            grid-template-columns: 1fr !important;
            gap: 3rem !important;
          }
          .security-text {
            text-align: center !important;
          }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
