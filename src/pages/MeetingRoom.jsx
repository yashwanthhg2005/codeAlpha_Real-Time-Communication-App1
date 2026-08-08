import React, { useEffect, useState, useRef } from 'react';
import { useMeeting } from '../context/MeetingContext';
import VideoCard from '../components/VideoCard';
import MeetingControls from '../components/MeetingControls';
import ChatPanel from '../components/ChatPanel';
import FilePanel from '../components/FilePanel';
import ParticipantsPanel from '../components/ParticipantsPanel';
import Whiteboard from '../components/Whiteboard';
import ToastContainer from '../components/Toast';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import {
  Mic,
  Video as Cam,
  Volume2,
  Tv,
  Check,
  X,
  Copy,
  Info,
  ChevronRight,
  Settings
} from 'lucide-react';

const MeetingRoom = ({ onNavigate }) => {
  const { user } = useAuth();
  const {
    activeMeeting,
    participants,
    activePanel,
    setActivePanel,
    leaveMeeting,
    isScreenSharing,
    screenStream,
    isDemoMode,
    addToast,
    // Device selections
    selectedMic,
    setSelectedMic,
    selectedCam,
    setSelectedCam,
    selectedSpeaker,
    setSelectedSpeaker,
    videoQuality,
    setVideoQuality
  } = useMeeting();

  const [copied, setCopied] = useState(false);
  const screenVideoRef = useRef(null);

  // Hook screen sharing track to video node
  useEffect(() => {
    if (screenVideoRef.current && screenStream) {
      screenVideoRef.current.srcObject = screenStream;
    }
  }, [screenStream]);

  // Clean redirection if room is left/terminated
  useEffect(() => {
    if (!activeMeeting) {
      onNavigate('dashboard');
    }
  }, [activeMeeting, onNavigate]);

  if (!activeMeeting) return null;

  // Handle meeting info copy
  const handleCopyLink = () => {
    const linkText = `ConnectSphere Meeting Room Info:\nMeeting ID: ${activeMeeting.id}\nPassword: ${activeMeeting.password}\nLink: http://localhost:5173/?room=${activeMeeting.id}`;
    navigator.clipboard.writeText(linkText);
    setCopied(true);
    addToast('Credentials Copied', 'Invitation copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  // Find if any participant is sharing screen
  const screenSharer = participants.find((p) => p.isScreenSharing);
  const isPresenterActive = isScreenSharing || screenSharer;

  // Layout selection for video grid
  const getGridClass = () => {
    const count = participants.length;
    if (count <= 1) return 'video-grid-1';
    if (count === 2) return 'video-grid-2';
    if (count === 3) return 'video-grid-3';
    if (count === 4) return 'video-grid-4';
    return 'video-grid-6';
  };

  return (
    <div className="meeting-room-layout">
      {/* Toast notifications overlay */}
      <ToastContainer />

      {/* Main meeting area */}
      <div className="meeting-main-area">
        
        {/* Top Meeting Metadata Header */}
        <div style={{
          padding: '1rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'linear-gradient(to bottom, rgba(5,7,15,0.9) 0%, rgba(5,7,15,0) 100%)',
          zIndex: 10
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', textAlign: 'left' }}>
            <h2 style={{ fontSize: '1.1rem', color: '#fff', fontWeight: 600 }}>
              {activeMeeting.name}
            </h2>
            <div style={{ width: '1px', height: '14px', background: 'rgba(255,255,255,0.2)' }}></div>
            <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', fontFamily: 'monospace' }}>
              Room ID: {activeMeeting.id}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button
              onClick={handleCopyLink}
              variant="outline"
              icon={copied ? Check : Copy}
              style={{
                padding: '0.4rem 0.75rem',
                fontSize: '0.75rem',
                color: '#fff',
                borderColor: 'rgba(255,255,255,0.15)',
                backgroundColor: 'rgba(255,255,255,0.03)'
              }}
            >
              {copied ? 'Copied Info' : 'Copy Room Info'}
            </Button>
          </div>
        </div>

        {/* Central Workspace Canvas Panel (Split layout if screen sharing or whiteboard is toggled) */}
        <div style={{
          flex: 1,
          display: 'flex',
          overflow: 'hidden',
          padding: '1rem 1.5rem 6.5rem', /* Padding at bottom leaves room for controls */
          gap: '1rem'
        }} className="meeting-central-viewport">
          
          {/* LEFT: Presentation Screen OR Whiteboard Canvas */}
          {activePanel === 'whiteboard' ? (
            <div style={{ flex: 1.5, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <Whiteboard />
            </div>
          ) : isPresenterActive ? (
            /* Large display for Screen Share feed */
            <div style={{
              flex: 1.5,
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              backgroundColor: '#05070f',
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0
            }}>
              <div style={{
                padding: '0.5rem 1rem',
                backgroundColor: 'rgba(0,0,0,0.5)',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid rgba(255,255,255,0.05)'
              }}>
                <span>Presentation Screen — {isScreenSharing ? 'You' : screenSharer?.name}</span>
                {isScreenSharing && (
                  <Button
                    onClick={() => {
                      // Trigger context toggle screen
                      const btn = document.querySelector('[data-tooltip="Stop Screen Sharing"]');
                      if (btn) btn.click();
                    }}
                    variant="danger"
                    style={{ padding: '0.2rem 0.5rem', fontSize: '0.65rem' }}
                  >
                    Stop Share
                  </Button>
                )}
              </div>
              <div style={{ flex: 1, position: 'relative' }}>
                {isScreenSharing && screenStream ? (
                  <video
                    ref={screenVideoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  /* Demonstration screen sharing mockup card */
                  <div style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '1rem',
                    background: 'radial-gradient(circle, #1e1b4b 0%, #05070f 100%)'
                  }}>
                    <Tv size={48} style={{ color: 'var(--accent-primary)', animation: 'pulse-glow 2s infinite' }} />
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span style={{ color: '#fff', fontWeight: 600 }}>David Miller is sharing their screen</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>"Presentation_Draft_v1.pptx"</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* RIGHT/CENTER: Participant feeds Grid */}
          {/* Note: if whiteboard/screenshare is active, render videos stacked side-by-side or side-column */}
          {(activePanel !== 'whiteboard' && !isPresenterActive) ? (
            <div className={`video-grid-container ${getGridClass()}`} style={{ flex: 1 }}>
              {participants.map((p) => (
                <VideoCard key={p.id} participant={p} />
              ))}
            </div>
          ) : (
            /* Side column for videos during active whiteboard or screen share */
            <div style={{
              width: '240px',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              overflowY: 'auto',
              flexShrink: 0
            }} className="meeting-side-videos">
              {participants.map((p) => (
                <div key={p.id} style={{ width: '100%', flexShrink: 0 }}>
                  <VideoCard participant={p} />
                </div>
              ))}
            </div>
          )}

        </div>

        {/* Floating Meeting Controls bottom bar */}
        <MeetingControls />
      </div>

      {/* Slide-out Drawers Side Panels */}
      {activePanel === 'chat' && <ChatPanel />}
      {activePanel === 'files' && <FilePanel />}
      {activePanel === 'participants' && <ParticipantsPanel />}
      
      {/* Settings Side Drawer Panel */}
      {activePanel === 'settings' && (
        <div className="meeting-panel-drawer animate-fade-in">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Settings size={18} style={{ color: 'var(--accent-primary)' }} />
              <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>Device Config</h3>
            </div>
            <button onClick={() => setActivePanel(null)} className="btn-icon" style={{ padding: '0.25rem' }}>
              <X size={16} />
            </button>
          </div>
          
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left' }}>
            {/* Mic */}
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Mic size={14} /> Microphone Selection
              </label>
              <select
                value={selectedMic}
                onChange={(e) => setSelectedMic(e.target.value)}
                className="form-input"
                style={{ appearance: 'auto', fontSize: '0.85rem' }}
              >
                <option value="default">Default System Audio In</option>
                <option value="internal">Built-in Microphone (Realtek)</option>
                <option value="external">External USB Headset Mic</option>
              </select>
            </div>

            {/* Camera */}
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Cam size={14} /> Camera Selection
              </label>
              <select
                value={selectedCam}
                onChange={(e) => setSelectedCam(e.target.value)}
                className="form-input"
                style={{ appearance: 'auto', fontSize: '0.85rem' }}
              >
                <option value="default">Default Web Camera</option>
                <option value="fhd">Integrated FHD WebCam</option>
                <option value="obs">OBS Virtual Camera</option>
              </select>
            </div>

            {/* Speaker */}
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Volume2 size={14} /> Speaker Selection
              </label>
              <select
                value={selectedSpeaker}
                onChange={(e) => setSelectedSpeaker(e.target.value)}
                className="form-input"
                style={{ appearance: 'auto', fontSize: '0.85rem' }}
              >
                <option value="default">Default Speakers (Realtek)</option>
                <option value="headphones">USB Headphones Out</option>
              </select>
            </div>

            {/* Resolution */}
            <div className="form-group">
              <label className="form-label">Video Quality</label>
              <select
                value={videoQuality}
                onChange={(e) => setVideoQuality(e.target.value)}
                className="form-input"
                style={{ appearance: 'auto', fontSize: '0.85rem' }}
              >
                <option value="360p">Low Bandwidth (360p)</option>
                <option value="720p">High Definition (720p)</option>
                <option value="1080p">Full HD (1080p)</option>
              </select>
            </div>
            
            <div style={{ height: '1px', background: 'var(--border-color)', margin: '0.5rem 0' }}></div>
            
            {/* Audio Test buttons */}
            <Button
              onClick={() => alert('Testing speaker... a beep sound is played (Mock trigger)')}
              variant="secondary"
              style={{ width: '100%', fontSize: '0.85rem' }}
            >
              Test Speaker Feed
            </Button>
          </div>
        </div>
      )}

      {/* Responsiveness Overrides */}
      <style>{`
        @media (max-width: 768px) {
          .meeting-central-viewport {
            flex-direction: column !important;
            padding: 0.5rem 0.5rem 6rem !important;
          }
          .meeting-side-videos {
            width: 100% !important;
            height: max-content !important;
            display: flex !important;
            flex-direction: row !important;
            overflow-x: auto !important;
            overflow-y: hidden !important;
          }
          .meeting-side-videos > div {
            width: 180px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default MeetingRoom;
