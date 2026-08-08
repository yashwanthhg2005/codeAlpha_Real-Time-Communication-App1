import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMeeting } from '../context/MeetingContext';
import Sidebar from '../components/Sidebar';
import Button from '../components/Button';
import Modal from '../components/Modal';
import {
  Search,
  Bell,
  Video,
  Plus,
  Calendar,
  FolderOpen,
  Palette,
  ArrowRight,
  Menu,
  Clock,
  ExternalLink,
  Users,
  Lock,
  Download,
  Info
} from 'lucide-react';

const Dashboard = ({ onNavigate, onSetActivePage, activePage }) => {
  const { user } = useAuth();
  const { addToast } = useMeeting();
  
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals status
  const [newMeetingModal, setNewMeetingModal] = useState(false);
  const [joinMeetingModal, setJoinMeetingModal] = useState(false);

  // Form parameters for scheduling/joining
  const [meetingName, setMeetingName] = useState('');
  const [meetingPassword, setMeetingPassword] = useState('');
  const [joinId, setJoinId] = useState('');
  const [joinPassword, setJoinPassword] = useState('');

  // Auto-listen to events from landing page redirects
  useEffect(() => {
    const openNewMeeting = () => setNewMeetingModal(true);
    const openJoinMeeting = () => setJoinMeetingModal(true);
    
    window.addEventListener('connectsphere-open-new-meeting', openNewMeeting);
    window.addEventListener('connectsphere-open-join-meeting', openJoinMeeting);
    
    return () => {
      window.removeEventListener('connectsphere-open-new-meeting', openNewMeeting);
      window.removeEventListener('connectsphere-open-join-meeting', openJoinMeeting);
    };
  }, []);

  // Generate dynamic greeting based on time of day
  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  };

  // Mock list of upcoming meetings
  const [upcomingMeetings, setUpcomingMeetings] = useState([
    {
      id: '829-102-392',
      title: 'Daily Standup & Sync',
      date: 'Today',
      time: '11:00 AM - 11:30 AM',
      participants: ['Sarah', 'David', 'Rahul', 'Alex'],
      rules: { enableWaitingRoom: false, allowScreenShare: true, allowFileShare: true, enableWhiteboard: true }
    },
    {
      id: '483-920-104',
      title: 'ConnectSphere Product Roadmap Review',
      date: 'Tomorrow',
      time: '02:00 PM - 03:00 PM',
      participants: ['Sarah', 'David', 'Emma', 'Oliver', 'Mia'],
      rules: { enableWaitingRoom: true, allowScreenShare: true, allowFileShare: true, enableWhiteboard: true }
    },
    {
      id: '723-839-445',
      title: 'Client Demo & Feedback',
      date: 'Aug 10, 2026',
      time: '04:30 PM - 05:15 PM',
      participants: ['Sarah', 'Liam', 'Charlotte'],
      rules: { enableWaitingRoom: false, allowScreenShare: true, allowFileShare: true, enableWhiteboard: true }
    }
  ]);

  // Mock activity feed log
  const recentActivities = [
    { type: 'meeting', desc: 'Sync session with Sarah Jenkins ended.', time: '2 hours ago', icon: Video },
    { type: 'file', desc: 'Uploaded "ConnectSphere_Layout_v2.pdf".', time: 'Yesterday', icon: FolderOpen },
    { type: 'whiteboard', desc: 'Modified Board "User Flow Brainstorm".', time: '3 days ago', icon: Palette }
  ];

  const handleCreateMeetingSubmit = (e) => {
    e.preventDefault();
    if (!meetingName.trim()) return;

    // Generate random meeting ID
    const randomId = Math.floor(100000000 + Math.random() * 900000000)
      .toString()
      .replace(/(\d{3})(\d{3})(\d{3})/, '$1-$2-$3');

    // Cache parameters inside sessionStorage to pick up in Pre-meeting room page
    const meetingConfig = {
      id: randomId,
      name: meetingName,
      duration: '45 mins',
      password: meetingPassword || '123456',
      enableWaitingRoom: false,
      allowScreenShare: true,
      allowFileShare: true,
      enableWhiteboard: true,
    };

    sessionStorage.setItem('connectsphere-new-room', JSON.stringify(meetingConfig));
    setNewMeetingModal(false);
    onNavigate('create-meeting');
  };

  const handleJoinMeetingSubmit = (e) => {
    e.preventDefault();
    if (!joinId.trim()) return;

    sessionStorage.setItem('connectsphere-join-id', joinId);
    sessionStorage.setItem('connectsphere-join-password', joinPassword);
    
    setJoinMeetingModal(false);
    onNavigate('join-meeting');
  };

  // Filter meeting cards based on query
  const filteredMeetings = upcomingMeetings.filter((m) =>
    m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.id.includes(searchQuery)
  );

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
        {/* Top Navbar */}
        <header className="glass-panel" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem 2rem',
          borderTop: 'none',
          borderLeft: 'none',
          borderRight: 'none',
          zIndex: 100
        }}>
          {/* Left search */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, maxWidth: '400px' }}>
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="hamburger-btn"
              style={{ display: 'flex', padding: '0.25rem' }}
            >
              <Menu size={20} />
            </button>
            <div style={{ position: 'relative', width: '100%' }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search meetings by name or ID..."
                className="form-input"
                style={{
                  borderRadius: 'var(--radius-full)',
                  paddingLeft: '2.5rem',
                  fontSize: '0.875rem',
                  backgroundColor: 'var(--bg-secondary)'
                }}
              />
              <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>
          </div>

          {/* Right menu details */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            {/* Notification bell */}
            <button
              onClick={() => addToast('Notifications', 'You have no new notifications.', 'info')}
              className="btn-icon"
              style={{ padding: '0.5rem', position: 'relative', display: 'flex' }}
            >
              <Bell size={16} />
              <span style={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: '6px',
                height: '6px',
                backgroundColor: 'var(--accent-secondary)',
                borderRadius: '50%'
              }} />
            </button>

            {/* Quick Profile Widget */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderLeft: '1px solid var(--border-color)', paddingLeft: '1.25rem' }}>
              <img
                src={user?.avatarUrl || 'https://api.dicebear.com/7.x/adventurer/svg?seed=Avatar'}
                alt="Profile"
                style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--bg-tertiary)' }}
              />
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }} className="dashboard-user-name">
                {user?.fullName.split(' ')[0]}
              </span>
            </div>
          </div>
        </header>

        {/* Dashboard Scrollable Body */}
        <div className="dashboard-content animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Welcome Area Banner */}
          <section className="glass-panel" style={{
            padding: '2.5rem 2rem',
            borderRadius: 'var(--radius-md)',
            backgroundImage: 'radial-gradient(circle at right, var(--accent-light) 0%, rgba(0,0,0,0) 60%)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.5rem',
            textAlign: 'left'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <h2 style={{ fontSize: '2rem', color: 'var(--text-primary)' }}>
                {getGreeting()}, <span className="gradient-text">{user?.fullName || 'Guest'}!</span>
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '480px' }}>
                Welcome back to your workspace. Start a new video conference room or look up your upcoming calendar appointments.
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Button onClick={() => setNewMeetingModal(true)} variant="primary" icon={Plus}>
                New Meeting
              </Button>
              <Button onClick={() => setJoinMeetingModal(true)} variant="secondary" icon={Video}>
                Join Meeting
              </Button>
            </div>
          </section>

          {/* Grid: Upcoming Meetings vs Activity Feed */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1.2fr 0.8fr',
            gap: '2rem'
          }} className="dashboard-grid">
            
            {/* Left: Upcoming Meetings list */}
            <section style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Calendar size={18} style={{ color: 'var(--accent-primary)' }} /> Upcoming Meetings
                </h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Showing {filteredMeetings.length} meetings
                </span>
              </div>

              {filteredMeetings.length === 0 ? (
                <div style={{
                  padding: '3rem 1.5rem',
                  border: '1px dashed var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  textAlign: 'center',
                  color: 'var(--text-muted)'
                }}>
                  No upcoming meetings found.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {filteredMeetings.map((meeting) => (
                    <div
                      key={meeting.id}
                      className="glass-panel"
                      style={{
                        padding: '1.5rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '1rem',
                        transition: 'all var(--transition-fast)'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-primary)'}
                      onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: '200px' }}>
                        <h4 style={{ fontSize: '1.05rem', color: 'var(--text-primary)' }}>{meeting.title}</h4>
                        
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Clock size={12} /> {meeting.date} ({meeting.time})
                          </span>
                          <span style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                            ID: {meeting.id}
                          </span>
                        </div>

                        {/* Participant Avatars */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                          <div style={{ display: 'flex', marginOverlapping: '-5px' }}>
                            {meeting.participants.slice(0, 3).map((name, i) => (
                              <div
                                key={i}
                                style={{
                                  width: '24px',
                                  height: '24px',
                                  borderRadius: '50%',
                                  background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
                                  border: '2px solid var(--bg-secondary)',
                                  color: '#fff',
                                  fontSize: '0.6rem',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 700,
                                  marginLeft: i > 0 ? '-6px' : 0
                                }}
                              >
                                {name[0]}
                              </div>
                            ))}
                            {meeting.participants.length > 3 && (
                              <div style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '50%',
                                backgroundColor: 'var(--bg-tertiary)',
                                border: '2px solid var(--bg-secondary)',
                                color: 'var(--text-secondary)',
                                fontSize: '0.6rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                marginLeft: '-6px'
                              }}>
                                +{meeting.participants.length - 3}
                              </div>
                            )}
                          </div>
                          <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                            {meeting.participants.join(', ')}
                          </span>
                        </div>
                      </div>

                      {/* Join meeting card button */}
                      <Button
                        onClick={() => {
                          sessionStorage.setItem('connectsphere-join-id', meeting.id);
                          sessionStorage.setItem('connectsphere-join-password', '123456');
                          onNavigate('join-meeting');
                        }}
                        variant="primary"
                        style={{ padding: '0.6rem 1.25rem', fontSize: '0.85rem' }}
                      >
                        Join Room
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Right: Recent activity logs */}
            <section style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Recent Activity
              </h3>

              <div className="glass-panel" style={{
                padding: '1.5rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem'
              }}>
                {recentActivities.map((act, index) => {
                  const Icon = act.icon;
                  return (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.75rem',
                        paddingBottom: index < recentActivities.length - 1 ? '1rem' : 0,
                        borderBottom: index < recentActivities.length - 1 ? '1px solid var(--border-color)' : 'none'
                      }}
                    >
                      <div style={{
                        backgroundColor: 'var(--bg-tertiary)',
                        color: 'var(--accent-primary)',
                        padding: '0.5rem',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex'
                      }}>
                        <Icon size={16} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                        <span style={{
                          fontSize: '0.85rem',
                          color: 'var(--text-primary)',
                          lineHeight: 1.4,
                          wordBreak: 'break-word'
                        }}>{act.desc}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                          {act.time}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* New Meeting Modal */}
      <Modal
        isOpen={newMeetingModal}
        onClose={() => setNewMeetingModal(false)}
        title="Schedule / Create Meeting"
        footerButtons={
          <>
            <Button variant="secondary" onClick={() => setNewMeetingModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleCreateMeetingSubmit}>Continue</Button>
          </>
        }
      >
        <form onSubmit={handleCreateMeetingSubmit}>
          <div className="form-group">
            <label className="form-label">Meeting Name</label>
            <input
              type="text"
              value={meetingName}
              onChange={(e) => setMeetingName(e.target.value)}
              placeholder="e.g. Project Sync Room"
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
              placeholder="Leave blank for default (123456)"
              className="form-input"
            />
          </div>
          <div style={{
            display: 'flex',
            gap: '0.5rem',
            padding: '0.75rem',
            backgroundColor: 'var(--accent-light)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--accent-primary)',
            color: 'var(--accent-primary)',
            fontSize: '0.8rem',
            marginTop: '1rem',
            textAlign: 'left'
          }}>
            <Info size={16} style={{ flexShrink: 0 }} />
            <span>Connecting to local virtual session. You can copy the shareable ID card to invite others once entered.</span>
          </div>
        </form>
      </Modal>

      {/* Join Meeting Modal */}
      <Modal
        isOpen={joinMeetingModal}
        onClose={() => setJoinMeetingModal(false)}
        title="Enter Meeting Room"
        footerButtons={
          <>
            <Button variant="secondary" onClick={() => setJoinMeetingModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleJoinMeetingSubmit}>Proceed</Button>
          </>
        }
      >
        <form onSubmit={handleJoinMeetingSubmit}>
          <div className="form-group">
            <label className="form-label">Meeting Room ID (Format: XXX-XXX-XXX)</label>
            <input
              type="text"
              value={joinId}
              onChange={(e) => setJoinId(e.target.value)}
              placeholder="e.g. 829-102-392"
              className="form-input"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Meeting Password (If required)</label>
            <input
              type="password"
              value={joinPassword}
              onChange={(e) => setJoinPassword(e.target.value)}
              placeholder="e.g. 123456"
              className="form-input"
            />
          </div>
        </form>
      </Modal>

      <style>{`
        @media (max-width: 992px) {
          .dashboard-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 576px) {
          .dashboard-user-name {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
