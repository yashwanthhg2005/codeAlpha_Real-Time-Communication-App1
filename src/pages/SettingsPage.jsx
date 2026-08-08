import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMeeting } from '../context/MeetingContext';
import { useTheme } from '../context/ThemeContext';
import Sidebar from '../components/Sidebar';
import Button from '../components/Button';
import {
  Mic,
  Video as Cam,
  Volume2,
  Settings,
  User,
  Lock,
  Sun,
  Moon,
  Info,
  Menu,
  ShieldCheck,
  Check
} from 'lucide-react';

const SettingsPage = ({ onNavigate, onSetActivePage, activePage }) => {
  const { user, updateProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const {
    // Device selections
    selectedMic,
    setSelectedMic,
    selectedCam,
    setSelectedCam,
    selectedSpeaker,
    setSelectedSpeaker,
    videoQuality,
    setVideoQuality,
    isMicEnabled,
    toggleMic,
    isCamEnabled,
    toggleCam,
    addToast
  } = useMeeting();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState('devices'); // 'devices' | 'account' | 'appearance'

  // Account inputs
  const [profileName, setProfileName] = useState(user?.fullName || 'Demo User');
  const [profileEmail, setProfileEmail] = useState(user?.email || 'user@connectsphere.com');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Default permissions toggles
  const [defaultMicOn, setDefaultMicOn] = useState(isMicEnabled);
  const [defaultCamOn, setDefaultCamOn] = useState(isCamEnabled);
  const [mirrorFeed, setMirrorFeed] = useState(true);

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateProfile({ fullName: profileName, email: profileEmail });
    addToast('Profile Updated', 'Your profile details were saved successfully.', 'success');
  };

  const handlePasswordSave = (e) => {
    e.preventDefault();
    if (!currentPassword) {
      alert('Please fill in your current password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('New passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }

    addToast('Password Reset', 'Password changed successfully.', 'success');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const subTabs = [
    { id: 'devices', label: 'Audio & Video Devices', icon: Settings },
    { id: 'appearance', label: 'Appearance Theme', icon: Sun },
    { id: 'account', label: 'Account Profile', icon: User }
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
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>Application Settings</h2>
        </header>

        {/* Dashboard Settings Body */}
        <div className="dashboard-content animate-fade-in" style={{
          display: 'grid',
          gridTemplateColumns: '240px 1fr',
          gap: '2.5rem',
          alignItems: 'flex-start'
        }} className="settings-grid">
          
          {/* Left: Settings sub-navigation bar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', textAlign: 'left' }} className="settings-sub-tabs">
            {subTabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSubTab(tab.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    padding: '0.75rem 1rem',
                    width: '100%',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: isSelected ? 'var(--accent-light)' : 'transparent',
                    color: isSelected ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    fontWeight: isSelected ? 600 : 500,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right: Sub settings content pages */}
          <div className="glass-panel" style={{
            padding: '2rem 1.5rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            textAlign: 'left'
          }}>
            
            {/* 1. Devices Tab View */}
            {activeSubTab === 'devices' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Hardware & Video Quality</h3>

                {/* Mic selection */}
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Mic size={14} /> Microphone Source
                  </label>
                  <select
                    value={selectedMic}
                    onChange={(e) => setSelectedMic(e.target.value)}
                    className="form-input"
                    style={{ appearance: 'auto' }}
                  >
                    <option value="default">Default Input System</option>
                    <option value="internal">Built-in Microphone (Realtek)</option>
                    <option value="external">External USB Headset Mic</option>
                  </select>
                </div>

                {/* Cam selection */}
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Cam size={14} /> Video Camera Device
                  </label>
                  <select
                    value={selectedCam}
                    onChange={(e) => setSelectedCam(e.target.value)}
                    className="form-input"
                    style={{ appearance: 'auto' }}
                  >
                    <option value="default">Default Video Camera</option>
                    <option value="fhd">Integrated FHD WebCam</option>
                    <option value="obs">OBS Virtual Camera</option>
                  </select>
                </div>

                {/* Speaker selection */}
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Volume2 size={14} /> Output Speakers
                  </label>
                  <select
                    value={selectedSpeaker}
                    onChange={(e) => setSelectedSpeaker(e.target.value)}
                    className="form-input"
                    style={{ appearance: 'auto' }}
                  >
                    <option value="default">Default Speakers Out (Realtek)</option>
                    <option value="headphones">USB Headset Stereo Output</option>
                  </select>
                </div>

                {/* Quality options */}
                <div className="form-group">
                  <label className="form-label">Default Broadcast Quality</label>
                  <select
                    value={videoQuality}
                    onChange={(e) => setVideoQuality(e.target.value)}
                    className="form-input"
                    style={{ appearance: 'auto' }}
                  >
                    <option value="360p">Low Bandwidth (360p)</option>
                    <option value="720p">High Definition (720p - Recommended)</option>
                    <option value="1080p">Full HD (1080p)</option>
                  </select>
                </div>

                <div style={{ height: '1px', background: 'var(--border-color)', margin: '0.25rem 0' }}></div>

                {/* Switch defaults */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <h4 style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>Meeting Entry Preferences</h4>
                  
                  <label className="form-checkbox">
                    <input
                      type="checkbox"
                      checked={defaultMicOn}
                      onChange={(e) => { setDefaultMicOn(e.target.checked); toggleMic(); }}
                    />
                    <span>Join meetings with microphone unmuted</span>
                  </label>

                  <label className="form-checkbox">
                    <input
                      type="checkbox"
                      checked={defaultCamOn}
                      onChange={(e) => { setDefaultCamOn(e.target.checked); toggleCam(); }}
                    />
                    <span>Join meetings with camera video enabled</span>
                  </label>

                  <label className="form-checkbox">
                    <input
                      type="checkbox"
                      checked={mirrorFeed}
                      onChange={(e) => setMirrorFeed(e.target.checked)}
                    />
                    <span>Mirror local camera feed in self preview</span>
                  </label>
                </div>
              </div>
            )}

            {/* 2. Appearance Theme Tab View */}
            {activeSubTab === 'appearance' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Display Theme Settings</h3>

                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  Configure your workspace colors theme preference. Select between dark navy primary surface or bright white cards.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }} className="theme-toggle-cards">
                  {/* Dark Mode Card */}
                  <div
                    onClick={() => { if (theme !== 'dark') toggleTheme(); }}
                    className="glass-panel"
                    style={{
                      padding: '1.5rem',
                      borderRadius: 'var(--radius-md)',
                      border: theme === 'dark' ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem',
                      backgroundColor: '#0c0f1d'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Moon size={20} style={{ color: 'var(--accent-primary)' }} />
                      {theme === 'dark' && <Check size={16} style={{ color: 'var(--accent-primary)' }} />}
                    </div>
                    <span style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.95rem' }}>Dark Theme</span>
                    <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Deep navy blue space</span>
                  </div>

                  {/* Light Mode Card */}
                  <div
                    onClick={() => { if (theme !== 'light') toggleTheme(); }}
                    className="glass-panel"
                    style={{
                      padding: '1.5rem',
                      borderRadius: 'var(--radius-md)',
                      border: theme === 'light' ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem',
                      backgroundColor: '#ffffff'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Sun size={20} style={{ color: 'var(--accent-primary)' }} />
                      {theme === 'light' && <Check size={16} style={{ color: 'var(--accent-primary)' }} />}
                    </div>
                    <span style={{ fontWeight: 600, color: '#111827', fontSize: '0.95rem' }}>Light Theme</span>
                    <span style={{ fontSize: '0.75rem', color: '#4b5563' }}>Clean white surfaces</span>
                  </div>
                </div>
              </div>
            )}

            {/* 3. Account Profile Tab View */}
            {activeSubTab === 'account' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                
                {/* Profile Edit */}
                <form onSubmit={handleProfileSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>Profile Details</h3>
                  
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="form-input"
                      required
                    />
                  </div>

                  <Button type="submit" variant="primary" style={{ width: 'max-content' }}>
                    Save Profile
                  </Button>
                </form>

                <div style={{ height: '1px', background: 'var(--border-color)' }}></div>

                {/* Password Change */}
                <form onSubmit={handlePasswordSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>Change Password</h3>
                  
                  <div className="form-group">
                    <label className="form-label">Current Password</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Confirm New Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="form-input"
                      required
                    />
                  </div>

                  <Button type="submit" variant="primary" style={{ width: 'max-content' }}>
                    Change Password
                  </Button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .settings-grid {
            grid-template-columns: 1fr !important;
            gap: 1.5rem !important;
          }
          .settings-sub-tabs {
            flex-direction: row !important;
            overflow-x: auto !important;
            scrollbar-width: none;
          }
          .settings-sub-tabs::-webkit-scrollbar {
            display: none;
          }
          .settings-sub-tabs > button {
            white-space: nowrap;
            width: max-content !important;
          }
        }
        @media (max-width: 576px) {
          .theme-toggle-cards {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default SettingsPage;
