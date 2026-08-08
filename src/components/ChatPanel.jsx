import React, { useState, useEffect, useRef } from 'react';
import { useMeeting } from '../context/MeetingContext';
import { Send, X } from 'lucide-react';

const ChatPanel = () => {
  const { messages, sendMessage, setActivePanel, participants } = useMeeting();
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(inputText);
    setInputText('');
  };

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="meeting-panel-drawer">
      {/* Panel Header */}
      <div className="panel-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>Meeting Chat</h3>
          <span style={{
            fontSize: '0.75rem',
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-secondary)',
            padding: '0.1rem 0.5rem',
            borderRadius: 'var(--radius-full)'
          }}>{messages.filter((m) => !m.isSystem).length}</span>
        </div>
        <button
          onClick={() => setActivePanel(null)}
          className="btn-icon"
          style={{ padding: '0.25rem' }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Message List */}
      <div className="panel-body" style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        padding: '1.25rem 1rem'
      }}>
        {messages.map((msg) => {
          if (msg.isSystem) {
            return (
              <div key={msg.id} style={{
                textAlign: 'center',
                margin: '0.5rem 0',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                fontStyle: 'italic'
              }}>
                {msg.text}
              </div>
            );
          }

          const isMe = msg.sender === 'Local User' || participants.find((p) => p.isLocal)?.name === msg.sender;

          return (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: isMe ? 'flex-end' : 'flex-start',
                alignSelf: isMe ? 'flex-end' : 'flex-start',
                maxWidth: '85%'
              }}
            >
              {/* Sender Name */}
              {!isMe && (
                <span style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-secondary)',
                  marginBottom: '0.25rem',
                  paddingLeft: '0.25rem'
                }}>{msg.sender}</span>
              )}
              
              {/* Bubble Body */}
              <div style={{
                backgroundColor: isMe ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
                color: isMe ? '#ffffff' : 'var(--text-primary)',
                padding: '0.6rem 0.9rem',
                borderRadius: isMe ? '12px 12px 0 12px' : '0 12px 12px 12px',
                fontSize: '0.875rem',
                wordBreak: 'break-word',
                boxShadow: 'var(--shadow-sm)'
              }}>
                {msg.text}
              </div>

              {/* Timestamp */}
              <span style={{
                fontSize: '0.65rem',
                color: 'var(--text-muted)',
                marginTop: '0.2rem',
                alignSelf: isMe ? 'flex-end' : 'flex-start',
                paddingRight: isMe ? '0.25rem' : 0,
                paddingLeft: isMe ? 0 : '0.25rem'
              }}>{msg.timestamp}</span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Footer */}
      <form onSubmit={handleSend} style={{
        padding: '1rem',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        gap: '0.5rem',
        backgroundColor: 'var(--bg-secondary)'
      }}>
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type message here..."
          className="form-input"
          style={{
            borderRadius: 'var(--radius-full)',
            padding: '0.6rem 1rem',
            fontSize: '0.875rem'
          }}
        />
        <button
          type="submit"
          className="btn-primary"
          style={{
            borderRadius: 'var(--radius-full)',
            padding: '0.5rem',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            flexShrink: 0
          }}
          disabled={!inputText.trim()}
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};

export default ChatPanel;
