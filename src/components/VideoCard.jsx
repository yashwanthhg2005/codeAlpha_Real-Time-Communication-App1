import React, { useRef, useEffect } from 'react';
import { Mic, MicOff, Tv, Shield } from 'lucide-react';

const VideoCard = ({ participant }) => {
  const videoRef = useRef(null);
  const { name, isLocal, hasVideo, hasAudio, isHost, isScreenSharing, stream } = participant;

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  // Extract initials for the avatar
  const getInitials = (userName) => {
    if (!userName) return 'U';
    const parts = userName.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return userName.substring(0, 2).toUpperCase();
  };

  return (
    <div className="glass-panel animate-fade-in" style={{
      position: 'relative',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      aspectRatio: '16/9',
      backgroundColor: '#0c0f1d',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: isScreenSharing ? '2px solid var(--accent-secondary)' : '1px solid var(--border-color)',
      boxShadow: isScreenSharing ? 'var(--shadow-glow)' : 'var(--shadow-sm)',
      transition: 'all var(--transition-normal)'
    }}>
      {/* Video stream OR Avatar placeholder */}
      {hasVideo && stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal} // Avoid feedback loops for local camera feed
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: isLocal ? 'scaleX(-1)' : 'none' // Mirror local camera feed
          }}
        />
      ) : (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1rem',
          zIndex: 2
        }}>
          {/* Avatar sphere */}
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: 'var(--radius-full)',
            background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.8rem',
            fontWeight: '700',
            color: '#ffffff',
            boxShadow: '0 8px 16px rgba(0,0,0,0.3)',
            animation: hasAudio ? 'pulse-glow 2s infinite' : 'none'
          }}>
            {getInitials(name)}
          </div>
          {/* Display status caption */}
          {!hasVideo && (
            <span style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              backgroundColor: 'rgba(0,0,0,0.4)',
              padding: '0.2rem 0.5rem',
              borderRadius: 'var(--radius-sm)'
            }}>Camera Offline</span>
          )}
        </div>
      )}

      {/* Screen Sharing overlay indicator */}
      {isScreenSharing && (
        <div style={{
          position: 'absolute',
          top: '0.75rem',
          right: '0.75rem',
          background: 'rgba(168, 85, 247, 0.9)',
          color: '#fff',
          padding: '0.35rem',
          borderRadius: 'var(--radius-full)',
          display: 'flex',
          zIndex: 10,
          boxShadow: 'var(--shadow-sm)'
        }} title="Sharing Screen">
          <Tv size={16} />
        </div>
      )}

      {/* Controls Overlay Footer */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'linear-gradient(to top, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0) 100%)',
        padding: '1rem 0.75rem 0.75rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 5
      }}>
        {/* Name and Host tags */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', minWidth: 0 }}>
          <span style={{
            fontSize: '0.875rem',
            fontWeight: 600,
            color: '#ffffff',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}>{name} {isLocal && '(You)'}</span>
          
          {isHost && (
            <span style={{
              fontSize: '0.65rem',
              fontWeight: 700,
              backgroundColor: 'var(--accent-primary)',
              color: '#ffffff',
              padding: '0.1rem 0.4rem',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.1rem'
            }}>
              <Shield size={8} /> Host
            </span>
          )}
        </div>

        {/* Audio mic status indicator */}
        <div style={{
          background: hasAudio ? 'rgba(0,0,0,0.5)' : 'rgba(239, 68, 68, 0.8)',
          color: '#ffffff',
          width: '24px',
          height: '24px',
          borderRadius: 'var(--radius-full)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
        }}>
          {hasAudio ? <Mic size={12} /> : <MicOff size={12} />}
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
