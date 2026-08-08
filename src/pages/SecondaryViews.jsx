import React, { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  FolderOpen,
  FileText,
  Download,
  Palette,
  Eye,
  Trash2,
  Calendar,
  Clock,
  Video,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Mail,
  Info
} from 'lucide-react';
import Button from '../components/Button';
import Modal from '../components/Modal';

/* ================= CONTACTS VIEW ================= */
export const ContactsView = () => {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');

  const [contacts, setContacts] = useState([
    { name: 'Sarah Jenkins', email: 'sarah.j@connectsphere.com', status: 'online', avatar: 'Sarah' },
    { name: 'David Miller', email: 'david.m@connectsphere.com', status: 'busy', avatar: 'David' },
    { name: 'Rahul Sharma', email: 'rahul.s@connectsphere.com', status: 'offline', avatar: 'Rahul' },
    { name: 'Alex Kumar', email: 'alex.k@connectsphere.com', status: 'online', avatar: 'Alex' },
  ]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    setContacts((prev) => [
      ...prev,
      { name: newName, email: newEmail, status: 'offline', avatar: newName.split(' ')[0] }
    ]);
    setNewName('');
    setNewEmail('');
    setModalOpen(false);
  };

  const filtered = contacts.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Contacts Directory</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Manage your team directory and quickly invite them to rooms.</p>
        </div>
        <Button onClick={() => setModalOpen(true)} variant="primary" icon={Plus}>Add Contact</Button>
      </div>

      <div style={{ position: 'relative', maxWidth: '400px', width: '100%' }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search contacts..."
          className="form-input"
          style={{ paddingLeft: '2.5rem', borderRadius: 'var(--radius-full)' }}
        />
        <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '1.25rem'
      }}>
        {filtered.map((c, i) => (
          <div key={i} className="glass-panel" style={{
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <img
                  src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${c.avatar}`}
                  alt={c.name}
                  style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--bg-tertiary)' }}
                />
                <span style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  border: '2px solid var(--bg-secondary)',
                  backgroundColor: c.status === 'online' ? 'var(--success)' : c.status === 'busy' ? 'var(--warning)' : 'var(--text-muted)'
                }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.email}</span>
              </div>
            </div>
            
            <Button
              onClick={() => alert(`Invite link sent to ${c.email}`)}
              variant="secondary"
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem' }}
            >
              Invite
            </Button>
          </div>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add New Contact" footerButtons={
        <>
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleAdd}>Add Contact</Button>
        </>
      }>
        <form onSubmit={handleAdd}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. John Doe" className="form-input" required />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="name@example.com" className="form-input" required />
          </div>
        </form>
      </Modal>
    </div>
  );
};


/* ================= SHARED FILES VIEW ================= */
export const FilesView = () => {
  const [files, setFiles] = useState([
    { name: 'ConnectSphere_Whitepaper.pdf', size: '4.2 MB', type: 'PDF', sender: 'David Miller', date: 'Aug 08, 2026' },
    { name: 'Roadmap_Presentation.pptx', size: '12.8 MB', type: 'PPTX', sender: 'Sarah Jenkins', date: 'Aug 05, 2026' },
    { name: 'UserFlow_Mockup.png', size: '1.4 MB', type: 'PNG', sender: 'You', date: 'Aug 01, 2026' },
    { name: 'Meeting_Notes.txt', size: '12 KB', type: 'TXT', sender: 'Alex Kumar', date: 'Jul 28, 2026' },
  ]);

  const handleDelete = (index) => {
    if (window.confirm('Delete this file?')) {
      setFiles((prev) => prev.filter((_, i) => i !== index));
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'left' }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Files Locker</h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Library of documents and graphics shared during active meeting sessions.</p>
      </div>

      <div className="glass-panel" style={{
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-color)',
        overflow: 'hidden'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
              <th style={{ padding: '1rem', textAlign: 'left' }}>File Name</th>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Sender</th>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Shared Date</th>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Size</th>
              <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {files.map((file, i) => (
              <tr key={i} style={{ borderBottom: i < files.length - 1 ? '1px solid var(--border-color)' : 'none', color: 'var(--text-secondary)' }}>
                <td style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FileText size={16} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                  <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{file.name}</span>
                </td>
                <td style={{ padding: '1rem' }}>{file.sender}</td>
                <td style={{ padding: '1rem' }}>{file.date}</td>
                <td style={{ padding: '1rem' }}>{file.size}</td>
                <td style={{ padding: '1rem', textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => alert(`Downloading ${file.name}`)}
                      className="btn-icon"
                      style={{ padding: '0.4rem' }}
                      title="Download"
                    >
                      <Download size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(i)}
                      className="btn-icon"
                      style={{ padding: '0.4rem', color: 'var(--danger)' }}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};


/* ================= WHITEBOARDS VIEW ================= */
export const WhiteboardsView = ({ onNavigate }) => {
  const [boards, setBoards] = useState([
    { name: 'Roadmap Brainstorm', elements: 28, lastEdited: '2 hours ago' },
    { name: 'Landing Layout Sketch', elements: 114, lastEdited: 'Yesterday' },
    { name: 'API Schema Flow', elements: 42, lastEdited: '4 days ago' },
  ]);

  const handleCreate = () => {
    // Open a blank whiteboard inside dashboard by forwarding user
    const mockRoom = {
      id: 'demo-whiteboard-room',
      name: 'Blank Whiteboard',
      duration: 'Unlimited',
      password: '',
      enableWaitingRoom: false,
      allowScreenShare: true,
      allowFileShare: true,
      enableWhiteboard: true,
    };
    
    // Auto launch
    sessionStorage.setItem('connectsphere-join-id', 'demo-whiteboard');
    sessionStorage.setItem('connectsphere-join-password', '');
    onNavigate('join-meeting');
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Whiteboards Gallery</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Access saved canvas whiteboards or launch a blank sketch workspace.</p>
        </div>
        <Button onClick={handleCreate} variant="primary" icon={Plus}>New Whiteboard</Button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '1.5rem'
      }}>
        {boards.map((b, i) => (
          <div key={i} className="glass-panel" style={{
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            transition: 'all var(--transition-fast)'
          }}
          onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-primary)'}
          onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
          >
            {/* Visual preview slot */}
            <div style={{
              height: '140px',
              backgroundColor: '#0a0e1a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              borderBottom: '1px solid var(--border-color)',
              position: 'relative'
            }}>
              <Palette size={32} style={{ opacity: 0.3 }} />
              <span style={{ fontSize: '0.7rem', position: 'absolute', bottom: '0.5rem', right: '0.5rem', background: 'rgba(0,0,0,0.5)', padding: '0.1rem 0.4rem', borderRadius: 'var(--radius-sm)' }}>
                {b.elements} shapes
              </span>
            </div>
            
            {/* Footer details */}
            <div style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', minWidth: 0 }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.name}</span>
                <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>Edited {b.lastEdited}</span>
              </div>
              
              <Button
                onClick={() => handleCreate()}
                variant="secondary"
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem' }}
                icon={Eye}
              >
                Open
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


/* ================= MEETINGS HISTORY VIEW ================= */
export const MeetingsView = ({ onNavigate }) => {
  const [meetingsList, setMeetingsList] = useState([
    { id: '829-102-392', title: 'Daily Standup & Sync', date: 'Today', time: '11:00 AM - 11:30 AM', status: 'upcoming' },
    { id: '483-920-104', title: 'Roadmap Review', date: 'Tomorrow', time: '02:00 PM - 03:00 PM', status: 'upcoming' },
    { id: '232-110-482', title: 'Marketing Sync', date: 'Yesterday', time: '09:30 AM', status: 'completed' },
    { id: '627-819-204', title: 'Client Debrief', date: 'Aug 04, 2026', time: '04:00 PM', status: 'completed' },
  ]);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Meeting Records</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>View scheduled conferences and history records of past meetings.</p>
        </div>
        <Button onClick={() => onNavigate('create-meeting')} variant="primary" icon={Plus}>Create Meeting</Button>
      </div>

      <div className="glass-panel" style={{ borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Meeting Title</th>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Meeting Room ID</th>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Date & Time</th>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Status</th>
              <th style={{ padding: '1rem', textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {meetingsList.map((m, i) => (
              <tr key={i} style={{ borderBottom: i < meetingsList.length - 1 ? '1px solid var(--border-color)' : 'none', color: 'var(--text-secondary)' }}>
                <td style={{ padding: '1rem' }}>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{m.title}</span>
                </td>
                <td style={{ padding: '1rem', fontFamily: 'monospace' }}>{m.id}</td>
                <td style={{ padding: '1rem' }}>{m.date} • {m.time}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '0.2rem 0.5rem',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: m.status === 'upcoming' ? 'var(--accent-light)' : 'var(--success-light)',
                    color: m.status === 'upcoming' ? 'var(--accent-primary)' : 'var(--success)',
                    textTransform: 'uppercase'
                  }}>
                    {m.status}
                  </span>
                </td>
                <td style={{ padding: '1rem', textAlign: 'right' }}>
                  {m.status === 'upcoming' ? (
                    <Button
                      onClick={() => {
                        sessionStorage.setItem('connectsphere-join-id', m.id);
                        sessionStorage.setItem('connectsphere-join-password', '123456');
                        onNavigate('join-meeting');
                      }}
                      variant="primary"
                      style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem' }}
                    >
                      Join
                    </Button>
                  ) : (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Purged</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};


/* ================= HELP & FAQ VIEW ================= */
const HelpFAQItem = ({ question, answer }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="glass-panel" style={{
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--border-color)',
      padding: '1.25rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem',
      cursor: 'pointer'
    }} onClick={() => setOpen(!open)}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>{question}</h4>
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </div>
      {open && (
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginTop: '0.25rem', animation: 'fadeIn 0.15s ease-out' }}>
          {answer}
        </p>
      )}
    </div>
  );
};

export const HelpView = () => {
  const [search, setSearch] = useState('');

  const faqs = [
    {
      question: 'How do I start a meeting in ConnectSphere?',
      answer: 'After logging in, go to the Dashboard and click the "New Meeting" button. Fill in the meeting name and password options, click create, copy the invitation info to invite your participants, and then click "Start Meeting Room" to join.'
    },
    {
      question: 'Does the application work without a backend server?',
      answer: 'Yes! ConnectSphere features a dedicated "Demo Mode". When a Socket.io signaling server is not configured in settings, the app runs completely inside your browser, simulating remote video streams, automatic chat inputs, whiteboard drawings, and file sharing to showcase all features.'
    },
    {
      question: 'How do I enable real-time collaboration with actual participants?',
      answer: 'To connect with real users, you need a running Socket.io signaling server. Go to Sidebar -> Settings, paste the URL of your signaling node under the connection section, and ConnectSphere will establish real peer-to-peer WebRTC connections between users in the same room.'
    },
    {
      question: 'Can I share my screen on mobile devices?',
      answer: 'Screen sharing relies on the browser-based getDisplayMedia API, which is supported on desktop/laptop web browsers. Most mobile browsers (iOS Safari, Android Chrome) block this capability due to operating system constraints.'
    },
    {
      question: 'Where are uploaded files and drawings stored?',
      answer: 'ConnectSphere prioritizes data protection. Shared files and drawing records are kept temporarily in-memory inside the active meeting room context. They are purged instantly once the meeting room is closed and are never saved to intermediate servers.'
    }
  ];

  const filtered = faqs.filter((faq) =>
    faq.question.toLowerCase().includes(search.toLowerCase()) ||
    faq.answer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'left' }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Help & Support Center</h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Find answers to frequently asked questions about security, WebRTC, and device setups.</p>
      </div>

      <div style={{ position: 'relative', maxWidth: '400px', width: '100%' }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search support FAQs..."
          className="form-input"
          style={{ paddingLeft: '2.5rem', borderRadius: 'var(--radius-full)' }}
        />
        <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filtered.map((faq, i) => (
          <HelpFAQItem key={i} question={faq.question} answer={faq.answer} />
        ))}
        {filtered.length === 0 && (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No FAQs found matching your search.
          </div>
        )}
      </div>

      <div style={{
        display: 'flex',
        gap: '0.75rem',
        padding: '1rem',
        borderRadius: 'var(--radius-sm)',
        backgroundColor: 'var(--accent-light)',
        border: '1px solid var(--accent-primary)',
        color: 'var(--accent-primary)',
        fontSize: '0.85rem',
        marginTop: '1rem',
        alignItems: 'center'
      }}>
        <Info size={18} style={{ flexShrink: 0 }} />
        <span>Still need assistance? Contact ConnectSphere support team at support@connectsphere.com.</span>
      </div>
    </div>
  );
};
