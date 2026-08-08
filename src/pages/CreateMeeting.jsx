import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMeeting } from '../context/MeetingContext';
import Sidebar from '../components/Sidebar';
import Button from '../components/Button';
import { Video, Calendar, Clock, Copy, Check, ArrowLeft, ArrowRight, ShieldCheck, Mail } from 'lucide-react';

const CreateMeeting = ({ onNavigate, onSetActivePage, activePage }) => {
  const { user } = useAuth();
  const { addToast, startMeeting } = useMeeting();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [createdRoomConfig, setCreatedRoomConfig] = useState(null);
  const [copied, setCopied] = useState(false);

  // Form Fields
  const [meetingName, setMeetingName] = useState('Sync Discussion');
  const [meetingDate, setMeetingDate] = useState(() => new Date().toISOString().substring(0, 10));
  const [meetingTime, setMeetingTime] = useState('11:00');
  const [meetingDuration, setMeetingDuration] = useState('45 Mins');
  const [meetingPassword, setMeetingPassword] = useState('123456');
  const [participantEmail, setParticipantEmail] = useState('');

  // Permission Rules
  const [enableWaitingRoom, setEnableWaitingRoom] = useState(false);
  const [muteOnEntry, setMuteOnEntry] = useState(false);
  const [allowScreenShare, setAllowScreenShare] = useState(true);
  const [allowFileShare, setAllowFileShare] = useState(true);
  const [enableWhiteboard, setEnableWhiteboard] = useState(true);

  // Listen if dashboard forwarded a new config
  useEffect(() => {
    const raw = sessionStorage.getItem('connectsphere-new-room');
    if (raw) {
      try {
        const data = JSON.parse(raw);
        setMeetingName(data.name);
        setMeetingPassword(data.password);
      } catch (e) {}
      sessionStorage.removeItem('connectsphere-new-room');
    }
  }, []);

  const handleCreate = (e) => {
    e.preventDefault();

    // Generate random meeting ID code
    const randomId = Math.floor(100000000 + Math.random() * 900000000)
      .toString()
      .replace(/(\d{3})(\d{3})(\d{3})/, '$1-$2-$3');

    const config = {
      id: randomId,
      name: meetingName,
      date: meetingDate,
      time: meetingTime,
      duration: meetingDuration,
      password: meetingPassword || '123456',
      rules: {
        enableWaitingRoom,
        muteOnEntry,
        allowScreenShare,
        allowFileShare,
        enableWhiteboard
      }
    };

    setCreatedRoomConfig(config);
    addToast('Meeting Created', `Meeting "${meetingName}" has been successfully scheduled!`, 'success');
  };

  const handleCopyLink = () => {
    if (!createdRoomConfig) return;
    const shareText = `ConnectSphere Meeting Room Info:\nRoom: ${createdRoomConfig.name}\nMeeting ID: ${createdRoomConfig.id}\nPassword: ${createdRoomConfig.password}\nLink: http://localhost:5173/?room=${createdRoomConfig.id}`;
    
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    addToast('Copied', 'Meeting credentials copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLaunch = () => {
    if (!createdRoomConfig) return;
    startMeeting(createdRoomConfig, user?.fullName);
    onNavigate('meeting-room');
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar Navigation */}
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
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>Create a Meeting</h2>
        </header>

        {/* Content Body */}
        <div className="dashboard-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
          
          {createdRoomConfig ? (
            /* Meeting Room Info Card View after creation */
            <div className="glass-panel animate-fade-in" style={{
              maxWidth: '560px',
              width: '100%',
              borderRadius: 'var(--radius-md)',
              padding: '2.5rem 2rem',
              border: '1px solid var(--border-color)',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem'
            }}>
              <div style={{
                background: 'var(--success-light)',
                color: 'var(--success)',
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto'
              }}>
                <ShieldCheck size={28} />
              </div>

              <div>
                <h3 style={{ fontSize: '1.4rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Meeting Scheduled Successfully</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Share the access details below with your participants to connect.
                </p>
              </div>

              {/* Credentials Box */}
              <div style={{
                backgroundColor: 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-sm)',
                padding: '1.25rem',
                border: '1px solid var(--border-color)',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Meeting Name</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{createdRoomConfig.name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Scheduled Time</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{createdRoomConfig.date} • {createdRoomConfig.time}</span>
                </div>
                <div style={{ height: '1px', background: 'var(--border-color)', margin: '0.25rem 0' }}></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Room ID</span>
                  <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--accent-primary)', fontFamily: 'monospace' }}>{createdRoomConfig.id}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Meeting Password</span>
                  <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'monospace' }}>{createdRoomConfig.password}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <Button onClick={handleCopyLink} variant="secondary" icon={copied ? Check : Copy} style={{ flex: 1 }}>
                  {copied ? 'Copied' : 'Copy Invitation'}
                </Button>
                <Button onClick={handleLaunch} variant="primary" icon={ArrowRight} style={{ flex: 1 }}>
                  Start Meeting Room
                </Button>
              </div>
            </div>
          ) : (
            /* Creation Form Layout */
            <form onSubmit={handleCreate} className="glass-panel animate-fade-in" style={{
              maxWidth: '680px',
              width: '100%',
              borderRadius: 'var(--radius-md)',
              padding: '2rem 1.5rem',
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem'
            }}>
              
              {/* Grid 1: Basic Info */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '1rem'
              }} className="create-form-grid">
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Meeting Name</label>
                  <input
                    type="text"
                    value={meetingName}
                    onChange={(e) => setMeetingName(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Scheduled Date</label>
                  <input
                    type="date"
                    value={meetingDate}
                    onChange={(e) => setMeetingDate(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Start Time</label>
                  <input
                    type="time"
                    value={meetingTime}
                    onChange={(e) => setMeetingTime(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Meeting Duration</label>
                  <select
                    value={meetingDuration}
                    onChange={(e) => setMeetingDuration(e.target.value)}
                    className="form-input"
                    style={{ appearance: 'auto' }}
                  >
                    <option>15 Mins</option>
                    <option>30 Mins</option>
                    <option>45 Mins</option>
                    <option>1 Hour</option>
                    <option>2 Hours</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Meeting Password</label>
                  <input
                    type="password"
                    value={meetingPassword}
                    onChange={(e) => setMeetingPassword(e.target.value)}
                    placeholder="e.g. 123456"
                    className="form-input"
                  />
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Invite Participant Emails (Comma-separated)</label>
                  <input
                    type="text"
                    value={participantEmail}
                    onChange={(e) => setParticipantEmail(e.target.value)}
                    placeholder="sarah@example.com, david@example.com"
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ height: '1px', background: 'var(--border-color)' }}></div>

              {/* Grid 2: Rules & toggles */}
              <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Session Permissions & Security</h4>
                
                <label className="form-checkbox">
                  <input
                    type="checkbox"
                    checked={enableWaitingRoom}
                    onChange={(e) => setEnableWaitingRoom(e.target.checked)}
                  />
                  <span>Enable Waiting Room (Host must approve entry)</span>
                </label>

                <label className="form-checkbox">
                  <input
                    type="checkbox"
                    checked={muteOnEntry}
                    onChange={(e) => setMuteOnEntry(e.target.checked)}
                  />
                  <span>Mute participants automatically on entry</span>
                </label>

                <label className="form-checkbox">
                  <input
                    type="checkbox"
                    checked={allowScreenShare}
                    onChange={(e) => setAllowScreenShare(e.target.checked)}
                  />
                  <span>Allow participants to share screens</span>
                </label>

                <label className="form-checkbox">
                  <input
                    type="checkbox"
                    checked={allowFileShare}
                    onChange={(e) => setAllowFileShare(e.target.checked)}
                  />
                  <span>Allow participants to share files</span>
                </label>

                <label className="form-checkbox">
                  <input
                    type="checkbox"
                    checked={enableWhiteboard}
                    onChange={(e) => setEnableWhiteboard(e.target.checked)}
                  />
                  <span>Enable whiteboard tool for participants</span>
                </label>
              </div>

              {/* Action */}
              <Button type="submit" variant="primary" icon={Plus} style={{ padding: '0.85rem 1.5rem', marginTop: '0.5rem' }}>
                Create Meeting Room
              </Button>
            </form>
          )}
        </div>
      </div>
      
      <style>{`
        @media (max-width: 576px) {
          .create-form-grid {
            grid-template-columns: 1fr !important;
          }
          .create-form-grid > div {
            grid-column: span 1 !important;
          }
        }
      `}</style>
    </div>
  );
};

export default CreateMeeting;
