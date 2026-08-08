import React from 'react';
import { useMeeting } from '../context/MeetingContext';
import { X, Mic, MicOff, Video, VideoOff, Trash2, ShieldAlert, Award, Shield } from 'lucide-react';

const ParticipantsPanel = () => {
  const {
    participants,
    muteParticipant,
    removeParticipant,
    makeHost,
    setActivePanel,
  } = useMeeting();

  // Find if local user is host
  const localParticipant = participants.find((p) => p.isLocal);
  const isLocalHost = localParticipant?.isHost;

  return (
    <div className="meeting-panel-drawer">
      {/* Panel Header */}
      <div className="panel-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>Participants</h3>
          <span style={{
            fontSize: '0.75rem',
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-secondary)',
            padding: '0.1rem 0.5rem',
            borderRadius: 'var(--radius-full)'
          }}>{participants.length}</span>
        </div>
        <button
          onClick={() => setActivePanel(null)}
          className="btn-icon"
          style={{ padding: '0.25rem' }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Participants List */}
      <div className="panel-body" style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem'
      }}>
        {participants.map((p) => (
          <div
            key={p.id}
            className="glass-panel animate-fade-in"
            style={{
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              border: '1px solid var(--border-color)',
            }}
          >
            {/* Left: Avatar & Info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-full)',
                background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.8rem',
                color: '#ffffff',
                flexShrink: 0
              }}>
                {p.name.substring(0, 2).toUpperCase()}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <span style={{
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>{p.name} {p.isLocal && '(You)'}</span>
                  
                  {p.isHost && (
                    <span style={{
                      fontSize: '0.6rem',
                      fontWeight: 700,
                      backgroundColor: 'var(--accent-primary)',
                      color: '#ffffff',
                      padding: '0.05rem 0.3rem',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      alignItems: 'center'
                    }}>
                      Host
                    </span>
                  )}
                </div>
                <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                  {p.connectionState === 'connected' ? 'Connected' : 'Connecting...'}
                </span>
              </div>
            </div>

            {/* Right: Media States & Host Tools */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {/* Audio Status */}
              <div style={{
                color: p.hasAudio ? 'var(--text-secondary)' : 'var(--danger)',
                display: 'flex',
                padding: '0.25rem'
              }}>
                {p.hasAudio ? <Mic size={14} /> : <MicOff size={14} />}
              </div>

              {/* Video Status */}
              <div style={{
                color: p.hasVideo ? 'var(--text-secondary)' : 'var(--danger)',
                display: 'flex',
                padding: '0.25rem'
              }}>
                {p.hasVideo ? <Video size={14} /> : <VideoOff size={14} />}
              </div>

              {/* Host Administrative Controls dropdown/buttons */}
              {isLocalHost && !p.isLocal && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  borderLeft: '1px solid var(--border-color)',
                  paddingLeft: '0.5rem',
                  marginLeft: '0.25rem'
                }}>
                  {/* Mute user */}
                  {p.hasAudio && (
                    <button
                      onClick={() => muteParticipant(p.id)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: '0.25rem',
                        display: 'flex'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.color = 'var(--warning)'}
                      onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                      title="Mute Participant"
                    >
                      <MicOff size={14} />
                    </button>
                  )}

                  {/* Make Host */}
                  {!p.isHost && (
                    <button
                      onClick={() => makeHost(p.id)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: '0.25rem',
                        display: 'flex'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.color = 'var(--success)'}
                      onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                      title="Transfer Host"
                    >
                      <Shield size={14} />
                    </button>
                  )}

                  {/* Kick user */}
                  <button
                    onClick={() => removeParticipant(p.id)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: '0.25rem',
                      display: 'flex'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.color = 'var(--danger)'}
                    onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                    title="Remove Participant"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ParticipantsPanel;
