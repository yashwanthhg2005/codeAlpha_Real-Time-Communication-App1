import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Button from '../components/Button';
import { ShieldCheck, Lock, EyeOff, ServerCrash, Key, ShieldAlert, Menu, ArrowLeft } from 'lucide-react';

const SecurityPage = ({ onNavigate, onSetActivePage, activePage }) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const securityMeasures = [
    {
      icon: Lock,
      title: 'Peer-to-Peer Encryption',
      desc: 'ConnectSphere uses WebRTC media streams. Video and audio feeds are encrypted end-to-end and sent directly between participants without passing through intermediate servers.'
    },
    {
      icon: Key,
      title: 'Protected Meetings',
      desc: 'All meeting rooms are safeguarded with randomly generated 9-digit Room IDs and custom alphanumeric passcodes to prevent unauthorized entries.'
    },
    {
      icon: EyeOff,
      title: 'In-Memory Sessions',
      desc: 'Shared documents, drawing history, and chat messages exist solely in-memory during active sessions. No logs are saved on servers, and files are purged immediately when the room is empty.'
    },
    {
      icon: ServerCrash,
      title: 'Decentralized Signaling',
      desc: 'The Socket.io signaling server only facilitates handshakes to establish the initial peer connections. Once connected, client feeds run independently of the server.'
    }
  ];

  return (
    <div className="dashboard-layout">
      {/* Navigation Sidebar */}
      <Sidebar
        activePage={activePage}
        onPageChange={onSetActivePage}
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
      />

      <div className="dashboard-main">
        {/* Top Navbar Header */}
        <header className="glass-panel" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '1rem 2rem',
          borderTop: 'none',
          borderLeft: 'none',
          borderRight: 'none',
          zIndex: 100
        }}>
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="hamburger-btn"
            style={{ display: 'flex', padding: '0.25rem' }}
          >
            <Menu size={20} />
          </button>
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>Security Architecture</h2>
        </header>

        {/* Page Content */}
        <div className="dashboard-content animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', textAlign: 'left' }}>
          
          {/* Hero Banner with Custom Badge */}
          <section className="glass-panel" style={{
            padding: '2.5rem 2rem',
            borderRadius: 'var(--radius-md)',
            backgroundImage: 'radial-gradient(circle at right, var(--success-light) 0%, rgba(0,0,0,0) 65%)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '2rem'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1, minWidth: '280px' }}>
              <div style={{
                backgroundColor: 'var(--success-light)',
                border: '1px solid var(--success)',
                color: 'var(--success)',
                fontSize: '0.8rem',
                fontWeight: 700,
                padding: '0.25rem 0.75rem',
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                width: 'max-content',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '0.5rem'
              }}>
                <ShieldCheck size={14} /> Privacy & Security First
              </div>
              <h2 style={{ fontSize: '1.8rem', color: 'var(--text-primary)' }}>How We Protect Your Communications</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '580px', lineHeight: 1.5 }}>
                At ConnectSphere, privacy is not an afterthought — it is the foundation of our technology stack. Read about our decentralized peer-to-peer design.
              </p>
            </div>
            
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              backgroundColor: 'var(--success-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--success)',
              boxShadow: '0 0 20px rgba(16, 185, 129, 0.25)',
              margin: '0 auto'
            }}>
              <ShieldCheck size={44} />
            </div>
          </section>

          {/* Grid of Security features */}
          <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-primary)' }}>Core Safety Measures</h3>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '1.5rem'
            }}>
              {securityMeasures.map((measure, index) => {
                const Icon = measure.icon;
                return (
                  <div
                    key={index}
                    className="glass-panel"
                    style={{
                      padding: '1.75rem 1.5rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      gap: '1rem',
                      alignItems: 'flex-start'
                    }}
                  >
                    <div style={{
                      backgroundColor: 'var(--bg-tertiary)',
                      color: 'var(--accent-primary)',
                      padding: '0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      flexShrink: 0
                    }}>
                      <Icon size={18} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', fontWeight: 600 }}>{measure.title}</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{measure.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* User controls card */}
          <section className="glass-panel" style={{
            padding: '1.75rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldAlert size={18} style={{ color: 'var(--warning)' }} /> User Security Guidelines
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              While WebRTC direct streams block eavesdropping, users should safeguard their credentials:
            </p>
            <ul style={{
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
              paddingLeft: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem'
            }}>
              <li>Do not publish Room IDs or meeting passwords on public pages.</li>
              <li>Toggle waiting rooms on to approve each participant manually (Host option).</li>
              <li>Mute or kick suspicious accounts immediately using Host dashboard tools.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};

export default SecurityPage;
