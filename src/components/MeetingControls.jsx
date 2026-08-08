import React from 'react';
import { useMeeting } from '../context/MeetingContext';
import {
  Mic,
  MicOff,
  Video as Cam,
  VideoOff as CamOff,
  Tv,
  MessageSquare,
  FolderOpen,
  Palette,
  Users,
  Settings,
  PhoneOff,
  WifiOff
} from 'lucide-react';

const MeetingControls = () => {
  const {
    isMicEnabled,
    isCamEnabled,
    isScreenSharing,
    activePanel,
    setActivePanel,
    toggleMic,
    toggleCam,
    toggleScreenShare,
    leaveMeeting,
    isDemoMode
  } = useMeeting();

  const handlePanelToggle = (panelId) => {
    setActivePanel((prev) => (prev === panelId ? null : panelId));
  };

  return (
    <div style={{
      position: 'absolute',
      bottom: '1.5rem',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 200,
      width: 'max-content',
      maxWidth: '90%',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '0.75rem 1.25rem',
      borderRadius: 'var(--radius-lg)',
      backgroundColor: 'rgba(10, 14, 26, 0.75)',
      boxShadow: 'var(--shadow-lg)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(16px)',
      overflowX: 'auto',
      scrollbarWidth: 'none' /* Firefox */
    }} className="meeting-controls-bar">
      
      {/* Demo Mode Notice */}
      {isDemoMode && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.25rem',
          backgroundColor: 'rgba(99, 102, 241, 0.2)',
          border: '1px solid rgba(99, 102, 241, 0.4)',
          color: 'var(--accent-primary)',
          fontSize: '0.7rem',
          fontWeight: 700,
          padding: '0.35rem 0.6rem',
          borderRadius: 'var(--radius-sm)',
          marginRight: '0.5rem',
          textTransform: 'uppercase',
          letterSpacing: '0.05em'
        }}>
          <WifiOff size={10} /> Demo Mode
        </div>
      )}

      {/* Mic Trigger */}
      <button
        onClick={toggleMic}
        className="btn-icon"
        style={{
          backgroundColor: isMicEnabled ? 'var(--bg-tertiary)' : 'var(--danger)',
          color: '#ffffff',
          border: '1px solid var(--border-color)',
          display: 'flex',
          cursor: 'pointer',
          padding: '0.65rem'
        }}
        data-tooltip={isMicEnabled ? 'Mute Microphone' : 'Unmute Microphone'}
      >
        {isMicEnabled ? <Mic size={20} /> : <MicOff size={20} />}
      </button>

      {/* Cam Trigger */}
      <button
        onClick={toggleCam}
        className="btn-icon"
        style={{
          backgroundColor: isCamEnabled ? 'var(--bg-tertiary)' : 'var(--danger)',
          color: '#ffffff',
          border: '1px solid var(--border-color)',
          display: 'flex',
          cursor: 'pointer',
          padding: '0.65rem'
        }}
        data-tooltip={isCamEnabled ? 'Stop Video' : 'Start Video'}
      >
        {isCamEnabled ? <Cam size={20} /> : <CamOff size={20} />}
      </button>

      {/* Screen Share Trigger */}
      <button
        onClick={toggleScreenShare}
        className="btn-icon"
        style={{
          backgroundColor: isScreenSharing ? 'var(--success)' : 'var(--bg-tertiary)',
          color: '#ffffff',
          border: '1px solid var(--border-color)',
          display: 'flex',
          cursor: 'pointer',
          padding: '0.65rem'
        }}
        data-tooltip={isScreenSharing ? 'Stop Screen Sharing' : 'Share Screen'}
      >
        <Tv size={20} />
      </button>

      <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }}></div>

      {/* Chat panel Toggle */}
      <button
        onClick={() => handlePanelToggle('chat')}
        className="btn-icon"
        style={{
          backgroundColor: activePanel === 'chat' ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
          color: '#ffffff',
          border: '1px solid var(--border-color)',
          display: 'flex',
          cursor: 'pointer',
          padding: '0.65rem'
        }}
        data-tooltip="Chat Feed"
      >
        <MessageSquare size={20} />
      </button>

      {/* File panel Toggle */}
      <button
        onClick={() => handlePanelToggle('files')}
        className="btn-icon"
        style={{
          backgroundColor: activePanel === 'files' ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
          color: '#ffffff',
          border: '1px solid var(--border-color)',
          display: 'flex',
          cursor: 'pointer',
          padding: '0.65rem'
        }}
        data-tooltip="Files Shared"
      >
        <FolderOpen size={20} />
      </button>

      {/* Whiteboard Toggle */}
      <button
        onClick={() => handlePanelToggle('whiteboard')}
        className="btn-icon"
        style={{
          backgroundColor: activePanel === 'whiteboard' ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
          color: '#ffffff',
          border: '1px solid var(--border-color)',
          display: 'flex',
          cursor: 'pointer',
          padding: '0.65rem'
        }}
        data-tooltip="Interactive Whiteboard"
      >
        <Palette size={20} />
      </button>

      {/* Participants panel Toggle */}
      <button
        onClick={() => handlePanelToggle('participants')}
        className="btn-icon"
        style={{
          backgroundColor: activePanel === 'participants' ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
          color: '#ffffff',
          border: '1px solid var(--border-color)',
          display: 'flex',
          cursor: 'pointer',
          padding: '0.65rem'
        }}
        data-tooltip="Participants List"
      >
        <Users size={20} />
      </button>

      {/* Settings Panel Toggle */}
      <button
        onClick={() => handlePanelToggle('settings')}
        className="btn-icon"
        style={{
          backgroundColor: activePanel === 'settings' ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
          color: '#ffffff',
          border: '1px solid var(--border-color)',
          display: 'flex',
          cursor: 'pointer',
          padding: '0.65rem'
        }}
        data-tooltip="Devices Settings"
      >
        <Settings size={20} />
      </button>

      <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }}></div>

      {/* Leave Meeting Room */}
      <button
        onClick={leaveMeeting}
        className="btn-danger"
        style={{
          borderRadius: 'var(--radius-full)',
          padding: '0.65rem 1.25rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          cursor: 'pointer',
          border: 'none'
        }}
        data-tooltip="Leave Call"
      >
        <PhoneOff size={16} />
        <span style={{ fontSize: '0.85rem' }} className="meeting-leave-text">Leave</span>
      </button>

      <style>{`
        .meeting-controls-bar::-webkit-scrollbar {
          display: none;
        }
        @media (max-width: 576px) {
          .meeting-leave-text {
            display: none;
          }
          .meeting-controls-bar {
            width: 95%;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

export default MeetingControls;
