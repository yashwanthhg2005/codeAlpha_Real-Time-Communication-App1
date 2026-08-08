import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMeeting } from '../context/MeetingContext';
import webrtcManager from '../services/WebRTCManager';
import Sidebar from '../components/Sidebar';
import Button from '../components/Button';
import { ArrowLeft, Mic, MicOff, Video, VideoOff, Play, ShieldAlert } from 'lucide-react';

const JoinMeeting = ({ onNavigate, onSetActivePage, activePage }) => {
  const { user } = useAuth();
  const {
    isMicEnabled,
    isCamEnabled,
    toggleMic,
    toggleCam,
    joinMeeting,
    addToast
  } = useMeeting();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [meetingId, setMeetingId] = useState('');
  const [meetingPassword, setMeetingPassword] = useState('');
  const [displayName, setDisplayName] = useState(user?.fullName || '');
  const [previewStream, setPreviewStream] = useState(null);
  
  const videoRef = useRef(null);

  // Hook inputs forwarded by dashboard triggers
  useEffect(() => {
    const cachedId = sessionStorage.getItem('connectsphere-join-id');
    const cachedPassword = sessionStorage.getItem('connectsphere-join-password');
    
    if (cachedId) setMeetingId(cachedId);
    if (cachedPassword) setMeetingPassword(cachedPassword);
    
    sessionStorage.removeItem('connectsphere-join-id');
    sessionStorage.removeItem('connectsphere-join-password');
  }, []);

  // Request media devices for local preview inside the green room
  useEffect(() => {
    let active = true;

    const startPreview = async () => {
      try {
        const stream = await webrtcManager.getLocalStream(isMicEnabled, isCamEnabled);
        if (active) {
          setPreviewStream(stream);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        }
      } catch (e) {
        console.warn('Could not load hardware preview stream:', e.message);
      }
    };

    startPreview();

    return () => {
      active = false;
      // Do not stop stream on unmount, MeetingRoom context will re-use it!
    };
  }, [isMicEnabled, isCamEnabled]);

  // Synchronize local preview element
  useEffect(() => {
    if (videoRef.current && previewStream && isCamEnabled) {
      videoRef.current.srcObject = previewStream;
    }
  }, [previewStream, isCamEnabled]);

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!meetingId.trim()) {
      addToast('Validation', 'Please enter a valid Meeting ID.', 'warning');
      return;
    }

    // Join room
    await joinMeeting(meetingId, meetingPassword, displayName);
    onNavigate('meeting-room');
  };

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
        {/* Header toolbar */}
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
          <Button onClick={() => onNavigate('dashboard')} variant="icon">
            <ArrowLeft size={16} />
          </Button>
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>Pre-Meeting Green Room</h2>
        </header>

        {/* Content Body Layout */}
        <div className="dashboard-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1.1fr 0.9fr',
            gap: '2.5rem',
            maxWidth: '900px',
            width: '100%'
          }} className="join-grid">
            
            {/* Left: Camera stream preview */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>Hardware Check</h3>
              
              {/* Media card box */}
              <div className="glass-panel" style={{
                position: 'relative',
                aspectRatio: '16/9',
                backgroundColor: '#0c0f1d',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--border-color)'
              }}>
                {isCamEnabled && previewStream ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                  />
                ) : (
                  <div style={{
                    width: '76px',
                    height: '76px',
                    borderRadius: '50%',
                    background: 'var(--bg-tertiary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-muted)',
                    fontSize: '1.5rem',
                    fontWeight: 700
                  }}>
                    {displayName ? displayName.substring(0, 2).toUpperCase() : 'CS'}
                  </div>
                )}

                {/* Floating Preview Overlay Badges */}
                <div style={{
                  position: 'absolute',
                  bottom: '1rem',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  display: 'flex',
                  gap: '0.75rem',
                  zIndex: 10
                }}>
                  {/* Mic toggle */}
                  <button
                    type="button"
                    onClick={toggleMic}
                    style={{
                      padding: '0.6rem',
                      borderRadius: '50%',
                      backgroundColor: isMicEnabled ? 'rgba(0,0,0,0.6)' : 'var(--danger)',
                      color: '#fff',
                      border: '1px solid var(--border-color)',
                      cursor: 'pointer',
                      display: 'flex'
                    }}
                    title={isMicEnabled ? 'Mute' : 'Unmute'}
                  >
                    {isMicEnabled ? <Mic size={16} /> : <MicOff size={16} />}
                  </button>

                  {/* Cam toggle */}
                  <button
                    type="button"
                    onClick={toggleCam}
                    style={{
                      padding: '0.6rem',
                      borderRadius: '50%',
                      backgroundColor: isCamEnabled ? 'rgba(0,0,0,0.6)' : 'var(--danger)',
                      color: '#fff',
                      border: '1px solid var(--border-color)',
                      cursor: 'pointer',
                      display: 'flex'
                    }}
                    title={isCamEnabled ? 'Stop Video' : 'Start Video'}
                  >
                    {isCamEnabled ? <Video size={16} /> : <VideoOff size={16} />}
                  </button>
                </div>
              </div>

              {!isCamEnabled && (
                <div style={{
                  display: 'flex',
                  gap: '0.4rem',
                  padding: '0.6rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--danger-light)',
                  border: '1px solid var(--danger)',
                  color: 'var(--danger)',
                  fontSize: '0.75rem'
                }}>
                  <ShieldAlert size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>Your camera is turned off. Other participants will see your avatar initials instead.</span>
                </div>
              )}
            </div>

            {/* Right: Join details form */}
            <form onSubmit={handleJoin} className="glass-panel" style={{
              borderRadius: 'var(--radius-md)',
              padding: '2rem 1.5rem',
              border: '1px solid var(--border-color)',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem'
            }}>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Enter Session</h3>

              <div className="form-group">
                <label className="form-label">Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Rahul Kumar"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Meeting Room ID (Format: XXX-XXX-XXX)</label>
                <input
                  type="text"
                  value={meetingId}
                  onChange={(e) => setMeetingId(e.target.value)}
                  placeholder="e.g. 829-102-392"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Meeting Password (Optional)</label>
                <input
                  type="password"
                  value={meetingPassword}
                  onChange={(e) => setMeetingPassword(e.target.value)}
                  placeholder="e.g. 123456"
                  className="form-input"
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <Button onClick={() => onNavigate('dashboard')} variant="secondary" style={{ flex: 1 }}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" icon={Play} style={{ flex: 1.5 }}>
                  Join Now
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
      
      <style>{`
        @media (max-width: 768px) {
          .join-grid {
            grid-template-columns: 1fr !important;
            gap: 2rem !important;
          }
        }
      `}</style>
    </div>
  );
};

export default JoinMeeting;
