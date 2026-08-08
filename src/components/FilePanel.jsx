import React, { useState, useRef } from 'react';
import { useMeeting } from '../context/MeetingContext';
import { X, Upload, FileText, Download, ShieldAlert, Sparkles } from 'lucide-react';

const FilePanel = () => {
  const { sharedFiles, shareFile, setActivePanel } = useMeeting();
  const [dragActive, setDragActive] = useState(false);
  const [uploadingName, setUploadingName] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  // File extension checks
  const allowedExtensions = ['PDF', 'DOCX', 'PPTX', 'JPG', 'PNG', 'TXT', 'ZIP'];

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  const processFile = (file) => {
    const ext = file.name.split('.').pop().toUpperCase();
    if (!allowedExtensions.includes(ext)) {
      alert(`Invalid file type. ConnectSphere supports: ${allowedExtensions.join(', ')}`);
      return;
    }

    // Simulate upload progress
    setUploadingName(file.name);
    setUploadProgress(0);
    
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            shareFile(file);
            setUploadingName('');
            setUploadProgress(0);
          }, 300);
          return 100;
        }
        return prev + 15;
      });
    }, 150);
  };

  return (
    <div className="meeting-panel-drawer">
      {/* Panel Header */}
      <div className="panel-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>Shared Files</h3>
          <span style={{
            fontSize: '0.75rem',
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-secondary)',
            padding: '0.1rem 0.5rem',
            borderRadius: 'var(--radius-full)'
          }}>{sharedFiles.length}</span>
        </div>
        <button
          onClick={() => setActivePanel(null)}
          className="btn-icon"
          style={{ padding: '0.25rem' }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Panel Body */}
      <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Upload Interface */}
        {uploadingName ? (
          <div className="glass-panel" style={{
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--accent-primary)',
            backgroundColor: 'var(--accent-light)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <FileText size={16} className="gradient-text" style={{ color: 'var(--accent-primary)' }} />
              <span style={{
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                flex: 1
              }}>{uploadingName}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: 700 }}>{uploadProgress}%</span>
            </div>
            
            {/* Progress line */}
            <div style={{
              width: '100%',
              height: '4px',
              backgroundColor: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-full)',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${uploadProgress}%`,
                height: '100%',
                backgroundColor: 'var(--accent-primary)',
                transition: 'width 0.1s ease-out'
              }} />
            </div>
          </div>
        ) : (
          <form
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={onButtonClick}
            className="drag-drop-area"
            style={{
              border: dragActive ? '2px dashed var(--accent-secondary)' : '2px dashed var(--accent-primary)',
              borderRadius: 'var(--radius-md)',
              padding: '1.75rem 1rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              style={{ display: 'none' }}
              accept={allowedExtensions.map((ext) => `.${ext.toLowerCase()}`).join(',')}
            />
            <Upload size={24} style={{ color: 'var(--accent-primary)', marginBottom: '0.25rem' }} />
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Drag files here or click to upload
            </span>
            <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
              Supports PDF, DOCX, PPTX, PNG, JPG, ZIP (Max 10MB)
            </span>
          </form>
        )}

        {/* File List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h4 style={{ fontSize: '0.875rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Available Files
          </h4>
          
          {sharedFiles.length === 0 ? (
            <div style={{
              padding: '2rem 1rem',
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: '0.85rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.5rem',
              border: '1px dashed var(--border-color)',
              borderRadius: 'var(--radius-md)'
            }}>
              <FileText size={20} style={{ opacity: 0.5 }} />
              <span>No files shared in this meeting yet.</span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {sharedFiles.map((file) => (
                <div
                  key={file.id}
                  className="glass-panel"
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    border: '1px solid var(--border-color)',
                    transition: 'all var(--transition-fast)'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-primary)'}
                  onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                    {/* Badge type representation */}
                    <div style={{
                      backgroundColor: 'var(--bg-tertiary)',
                      color: 'var(--accent-primary)',
                      fontWeight: 700,
                      fontSize: '0.7rem',
                      padding: '0.4rem 0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      fontFamily: 'monospace',
                      flexShrink: 0
                    }}>{file.type}</div>

                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                      <span style={{
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>{file.name}</span>
                      <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                        {file.size} • By {file.sender} • {file.timestamp}
                      </span>
                    </div>
                  </div>

                  {/* Mock download */}
                  <a
                    href="#download"
                    onClick={(e) => {
                      e.preventDefault();
                      alert(`Downloading "${file.name}" (Demonstration trigger)`);
                    }}
                    style={{
                      padding: '0.4rem',
                      backgroundColor: 'var(--bg-tertiary)',
                      color: 'var(--text-secondary)',
                      borderRadius: 'var(--radius-full)',
                      display: 'flex',
                      flexShrink: 0,
                      transition: 'all var(--transition-fast)'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--accent-light)';
                      e.currentTarget.style.color = 'var(--accent-primary)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
                      e.currentTarget.style.color = 'var(--text-secondary)';
                    }}
                    title="Download File"
                  >
                    <Download size={14} />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Security Warning Badge */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          padding: '0.75rem',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: 'var(--danger-light)',
          border: '1px solid var(--danger)',
          color: 'var(--danger)',
          fontSize: '0.725rem'
        }}>
          <ShieldAlert size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>Files are shared in-memory for this demo. They will be deleted once you leave the meeting room.</span>
        </div>
      </div>
    </div>
  );
};

export default FilePanel;
