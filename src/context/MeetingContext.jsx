import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import socketService from '../services/SocketService';
import webrtcManager from '../services/WebRTCManager';
import { useAuth } from './AuthContext';

const MeetingContext = createContext();

export const MeetingProvider = ({ children }) => {
  const { user } = useAuth();
  
  // Meeting Config & Room Details
  const [activeMeeting, setActiveMeeting] = useState(null); // { id, name, duration, password, ...rules }
  const [localStream, setLocalStream] = useState(null);
  const [screenStream, setScreenStream] = useState(null);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  
  // Device States
  const [isMicEnabled, setIsMicEnabled] = useState(true);
  const [isCamEnabled, setIsCamEnabled] = useState(true);
  const [selectedMic, setSelectedMic] = useState('');
  const [selectedCam, setSelectedCam] = useState('');
  const [selectedSpeaker, setSelectedSpeaker] = useState('');
  const [videoQuality, setVideoQuality] = useState('720p');
  
  // UI States
  const [activePanel, setActivePanel] = useState(null); // 'chat' | 'files' | 'whiteboard' | 'participants' | 'settings' | null
  const [toasts, setToasts] = useState([]);
  
  // Meeting Session State
  const [participants, setParticipants] = useState([]); // Array of { id, name, isLocal, hasVideo, hasAudio, isHost, connectionState, isScreenSharing }
  const [messages, setMessages] = useState([]); // Array of { id, sender, text, timestamp, isSystem }
  const [sharedFiles, setSharedFiles] = useState([]); // Array of { id, name, size, type, sender, timestamp }
  const [whiteboardHistory, setWhiteboardHistory] = useState([]); // Drawing coordinates/actions
  
  // Connection Configuration
  const [signalingServerUrl, setSignalingServerUrl] = useState(''); // Empty triggers Demo Mode
  const [isDemoMode, setIsDemoMode] = useState(true);

  // References
  const demoTimers = useRef([]);
  const whiteboardSyncCallback = useRef(null);

  // Toast Generator
  const addToast = (title, message, type = 'info') => {
    const id = Math.random().toString(36).substring(7);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Connect/Disconnect Signaling Sockets
  const configureSignaling = (url) => {
    setSignalingServerUrl(url);
    if (url) {
      setIsDemoMode(false);
      socketService.connect(url);
    } else {
      setIsDemoMode(true);
      socketService.disconnect();
    }
  };

  // Start Meeting Room Setup
  const startMeeting = async (meetingConfig, displayName) => {
    setActiveMeeting(meetingConfig);
    const roomUser = user || { fullName: displayName || 'Anonymous User' };
    setIsDemoMode(!signalingServerUrl);
    
    // Setup Local Media Stream
    try {
      const stream = await webrtcManager.getLocalStream(isMicEnabled, isCamEnabled);
      setLocalStream(stream);
      
      const localParticipant = {
        id: 'local',
        name: roomUser.fullName,
        isLocal: true,
        hasVideo: isCamEnabled,
        hasAudio: isMicEnabled,
        isHost: true,
        connectionState: 'connected',
        isScreenSharing: false,
        stream: stream
      };
      
      setParticipants([localParticipant]);
      
      addToast('Meeting Started', `Successfully started room: ${meetingConfig.name}`, 'success');

      // Socket mode signaling start
      if (signalingServerUrl) {
        socketService.emit('join-room', {
          roomId: meetingConfig.id,
          userId: 'local',
          userName: roomUser.fullName,
          hasVideo: isCamEnabled,
          hasAudio: isMicEnabled
        });
        
        webrtcManager.setupSignaling(meetingConfig.id, 'local');
        
        webrtcManager.onStreamAdded = (userId, stream, isScreenShare) => {
          setParticipants((prev) => {
            const index = prev.findIndex((p) => p.id === userId);
            if (index !== -1) {
              const updated = [...prev];
              updated[index] = { ...updated[index], stream, hasVideo: true };
              return updated;
            } else {
              return [...prev, {
                id: userId,
                name: `User-${userId.substring(0, 4)}`,
                isLocal: false,
                hasVideo: true,
                hasAudio: true,
                isHost: false,
                connectionState: 'connected',
                isScreenSharing: isScreenShare,
                stream: stream
              }];
            }
          });
          addToast('Participant Stream', 'Received participant camera stream', 'info');
        };

        webrtcManager.onStreamRemoved = (userId) => {
          setParticipants((prev) => prev.filter((p) => p.id !== userId));
          addToast('Participant Left', 'A user disconnected from this room', 'warning');
        };
      } else {
        // DEMO MODE SCHEDULERS
        setupDemoMeetingSimulation();
      }
    } catch (e) {
      addToast('Media Failure', 'Could not open Camera or Microphone permissions.', 'danger');
      // Create a mock local track if permissions fail so the UI doesn't break
      const localParticipant = {
        id: 'local',
        name: roomUser.fullName,
        isLocal: true,
        hasVideo: false,
        hasAudio: false,
        isHost: true,
        connectionState: 'connected',
        isScreenSharing: false,
        stream: null
      };
      setParticipants([localParticipant]);
    }
  };

  // Join Existing Meeting
  const joinMeeting = async (meetingId, password, displayName) => {
    // Lookup scheduled meeting metadata or generate dummy metadata
    const roomDetails = {
      id: meetingId,
      name: `Room #${meetingId}`,
      duration: '45 mins',
      password: password,
      enableWaitingRoom: false,
      allowScreenShare: true,
      allowFileShare: true,
      enableWhiteboard: true,
    };
    
    await startMeeting(roomDetails, displayName);
  };

  // Leave active meeting
  const leaveMeeting = () => {
    // Clear demo timers
    demoTimers.current.forEach((t) => clearTimeout(t));
    demoTimers.current = [];
    
    // Stop WebRTC and reset
    webrtcManager.clearAllConnections();
    
    if (!isDemoMode && activeMeeting) {
      socketService.emit('leave-room', { roomId: activeMeeting.id, userId: 'local' });
      socketService.disconnect();
    }
    
    setActiveMeeting(null);
    setLocalStream(null);
    setScreenStream(null);
    setIsScreenSharing(false);
    setParticipants([]);
    setMessages([]);
    setSharedFiles([]);
    setWhiteboardHistory([]);
    setActivePanel(null);
    addToast('Meeting Ended', 'You have left the meeting room.', 'info');
  };

  // Toggle Microphones & Cameras
  const toggleMic = () => {
    const newState = !isMicEnabled;
    setIsMicEnabled(newState);
    webrtcManager.setAudioEnabled(newState);
    
    setParticipants((prev) =>
      prev.map((p) => (p.isLocal ? { ...p, hasAudio: newState } : p))
    );

    if (!isDemoMode && activeMeeting) {
      socketService.emit('toggle-audio', { roomId: activeMeeting.id, hasAudio: newState });
    }
  };

  const toggleCam = () => {
    const newState = !isCamEnabled;
    setIsCamEnabled(newState);
    webrtcManager.setVideoEnabled(newState);
    
    setParticipants((prev) =>
      prev.map((p) => (p.isLocal ? { ...p, hasVideo: newState } : p))
    );

    if (!isDemoMode && activeMeeting) {
      socketService.emit('toggle-video', { roomId: activeMeeting.id, hasVideo: newState });
    }
  };

  // Toggle Screen Sharing
  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      webrtcManager.stopScreenShare();
      setScreenStream(null);
      setIsScreenSharing(false);
      
      setParticipants((prev) =>
        prev.map((p) => (p.isLocal ? { ...p, isScreenSharing: false } : p))
      );

      if (!isDemoMode && activeMeeting) {
        socketService.emit('screen-share-stopped', { roomId: activeMeeting.id });
      }
      addToast('Screen Share Stopped', 'You stopped sharing your screen', 'info');
    } else {
      try {
        const stream = await webrtcManager.startScreenShare();
        setScreenStream(stream);
        setIsScreenSharing(true);
        
        setParticipants((prev) =>
          prev.map((p) => (p.isLocal ? { ...p, isScreenSharing: true } : p))
        );

        if (!isDemoMode && activeMeeting) {
          socketService.emit('screen-share-started', { roomId: activeMeeting.id });
        }
        addToast('Screen Share Started', 'Sharing screen with participants', 'success');
      } catch (e) {
        addToast('Screen Share Blocked', 'Permission denied or browser error.', 'danger');
      }
    }
  };

  // Host Controls: Mute Participant
  const muteParticipant = (userId) => {
    if (isDemoMode) {
      setParticipants((prev) =>
        prev.map((p) => (p.id === userId ? { ...p, hasAudio: false } : p))
      );
      addToast('Host Action', 'Muted participant successfully', 'success');
      
      // Simulate system message
      const targetUser = participants.find((p) => p.id === userId);
      if (targetUser) {
        addSystemMessage(`${targetUser.name} was muted by Host.`);
      }
    } else if (activeMeeting) {
      socketService.emit('host-mute-user', { roomId: activeMeeting.id, targetUserId: userId });
      addToast('Host Action Requested', `Request sent to mute user`, 'info');
    }
  };

  // Host Controls: Remove Participant
  const removeParticipant = (userId) => {
    if (isDemoMode) {
      const targetUser = participants.find((p) => p.id === userId);
      setParticipants((prev) => prev.filter((p) => p.id !== userId));
      
      if (targetUser) {
        addToast('Host Action', `Removed ${targetUser.name} from meeting`, 'warning');
        addSystemMessage(`${targetUser.name} was removed by Host.`);
      }
    } else if (activeMeeting) {
      socketService.emit('host-kick-user', { roomId: activeMeeting.id, targetUserId: userId });
    }
  };

  // Host Controls: Make Host
  const makeHost = (userId) => {
    setParticipants((prev) =>
      prev.map((p) => ({
        ...p,
        isHost: p.id === userId ? true : p.isLocal ? false : p.isHost
      }))
    );
    const targetUser = participants.find((p) => p.id === userId);
    if (targetUser) {
      addToast('Host Action', `${targetUser.name} is now the host.`, 'success');
      addSystemMessage(`${targetUser.name} was made Host.`);
    }
  };

  // Real-Time Message Operations
  const sendMessage = (text) => {
    const newMessage = {
      id: Math.random().toString(36).substring(7),
      sender: user ? user.fullName : 'Local User',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSystem: false,
    };

    setMessages((prev) => [...prev, newMessage]);
    
    if (!isDemoMode && activeMeeting) {
      socketService.emit('chat-message', { roomId: activeMeeting.id, message: newMessage });
    }
  };

  const addSystemMessage = (text) => {
    const newMessage = {
      id: Math.random().toString(36).substring(7),
      sender: 'System',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSystem: true,
    };
    setMessages((prev) => [...prev, newMessage]);
  };

  // Real-Time File Sharing Operations
  const shareFile = (fileObj) => {
    const newFile = {
      id: Math.random().toString(36).substring(7),
      name: fileObj.name,
      size: (fileObj.size / (1024 * 1024)).toFixed(2) + ' MB',
      type: fileObj.name.split('.').pop().toUpperCase(),
      sender: user ? user.fullName : 'Local User',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      downloadUrl: '#',
    };

    setSharedFiles((prev) => [newFile, ...prev]);
    addToast('File Shared', `You shared "${fileObj.name}" successfully`, 'success');

    if (!isDemoMode && activeMeeting) {
      socketService.emit('file-shared', { roomId: activeMeeting.id, file: newFile });
    }
  };

  // Real-Time Whiteboard Synchronization
  const updateWhiteboard = (drawAction) => {
    // Local update
    setWhiteboardHistory((prev) => [...prev, drawAction]);
    
    if (!isDemoMode && activeMeeting) {
      socketService.emit('whiteboard-update', { roomId: activeMeeting.id, drawAction });
    }
  };

  const clearWhiteboard = () => {
    setWhiteboardHistory([]);
    if (!isDemoMode && activeMeeting) {
      socketService.emit('whiteboard-clear', { roomId: activeMeeting.id });
    }
  };

  const setWhiteboardSyncCallback = (callback) => {
    whiteboardSyncCallback.current = callback;
  };

  // DEMO MODE EVENT SIMULATIONS
  const setupDemoMeetingSimulation = () => {
    // 1. Setup simulated users
    const user1 = {
      id: 'demo-1',
      name: 'Sarah Jenkins',
      isLocal: false,
      hasVideo: true,
      hasAudio: false,
      isHost: false,
      connectionState: 'connected',
      isScreenSharing: false,
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sarah'
    };

    const user2 = {
      id: 'demo-2',
      name: 'David Miller',
      isLocal: false,
      hasVideo: false,
      hasAudio: true,
      isHost: false,
      connectionState: 'connected',
      isScreenSharing: false,
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=David'
    };

    // 2. Schedule Sarah Joining
    const join1 = setTimeout(() => {
      setParticipants((prev) => [...prev, user1]);
      addSystemMessage('Sarah Jenkins joined the meeting');
      addToast('Participant Joined', 'Sarah Jenkins has joined the meeting room', 'info');
    }, 2500);

    // 3. Schedule David Joining
    const join2 = setTimeout(() => {
      setParticipants((prev) => [...prev, user2]);
      addSystemMessage('David Miller joined the meeting');
      addToast('Participant Joined', 'David Miller has joined the meeting room', 'info');
    }, 4500);

    // 4. Chat Messages Simulation
    const msg1 = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: 'mock-msg-1',
          sender: 'Sarah Jenkins',
          text: 'Hi everyone! Glad to be here today.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isSystem: false,
        },
      ]);
      addToast('New Message', 'Sarah Jenkins: Hi everyone! Glad to be...', 'info');
    }, 7000);

    const msg2 = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: 'mock-msg-2',
          sender: 'David Miller',
          text: 'Hey all. Let me upload the draft document for review.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isSystem: false,
        },
      ]);
      addToast('New Message', 'David Miller: Hey all. Let me upload...', 'info');
    }, 12000);

    // 5. File Share Simulation
    const file1 = setTimeout(() => {
      const mockFile = {
        id: 'mock-file-1',
        name: 'ConnectSphere_Project_Brief.pdf',
        size: '2.4 MB',
        type: 'PDF',
        sender: 'David Miller',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        downloadUrl: '#',
      };
      setSharedFiles((prev) => [mockFile, ...prev]);
      addToast('New File Shared', 'David Miller shared ConnectSphere_Project_Brief.pdf', 'success');
    }, 15000);

    // 6. Screenshare Simulation (David sharing)
    const ss1 = setTimeout(() => {
      setParticipants((prev) =>
        prev.map((p) => (p.id === 'demo-2' ? { ...p, isScreenSharing: true } : p))
      );
      addSystemMessage('David Miller started screen sharing');
      addToast('Screen Share Started', 'David Miller is sharing their screen', 'info');
    }, 22000);

    // 7. Whiteboard drawing synchronization simulation
    const draw1 = setTimeout(() => {
      if (whiteboardSyncCallback.current) {
        addToast('Whiteboard Sync', 'Sarah Jenkins is editing the Whiteboard', 'info');
        // Let's draw some lines on the canvas to show active synchronization
        // Send a circle or path
        const centerWidth = 400;
        const centerHeight = 300;
        
        // Draw a simulated face on Sarah's behalf
        const drawFace = [
          { type: 'start', x: centerWidth, y: centerHeight, tool: 'pencil', color: '#ff007f', size: 5 },
          { type: 'draw', x: centerWidth + 50, y: centerHeight, tool: 'pencil', color: '#ff007f', size: 5 },
          { type: 'draw', x: centerWidth + 50, y: centerHeight + 50, tool: 'pencil', color: '#ff007f', size: 5 },
          { type: 'draw', x: centerWidth, y: centerHeight + 50, tool: 'pencil', color: '#ff007f', size: 5 },
          { type: 'draw', x: centerWidth, y: centerHeight, tool: 'pencil', color: '#ff007f', size: 5 },
        ];
        
        drawFace.forEach((action, index) => {
          setTimeout(() => {
            if (whiteboardSyncCallback.current) {
              whiteboardSyncCallback.current(action);
            }
          }, index * 100);
        });
      }
    }, 28000);

    demoTimers.current = [join1, join2, msg1, msg2, file1, ss1, draw1];
  };

  // Bind socket listeners for Connected Mode
  useEffect(() => {
    if (isDemoMode) return;

    const handleChat = (message) => {
      setMessages((prev) => [...prev, message]);
      addToast('New Message', `${message.sender}: ${message.text.substring(0, 20)}...`, 'info');
    };

    const handleFile = (file) => {
      setSharedFiles((prev) => [file, ...prev]);
      addToast('File Shared', `${file.sender} shared ${file.name}`, 'success');
    };

    const handleWhiteboardUpdate = ({ drawAction }) => {
      setWhiteboardHistory((prev) => [...prev, drawAction]);
      if (whiteboardSyncCallback.current) {
        whiteboardSyncCallback.current(drawAction);
      }
    };

    const handleWhiteboardClear = () => {
      setWhiteboardHistory([]);
      if (whiteboardSyncCallback.current) {
        // Redraw/clear local
        whiteboardSyncCallback.current({ type: 'clear' });
      }
      addToast('Whiteboard Cleared', 'The whiteboard was cleared by another participant', 'warning');
    };

    const handleUserToggledVideo = ({ userId, hasVideo }) => {
      setParticipants((prev) =>
        prev.map((p) => (p.id === userId ? { ...p, hasVideo } : p))
      );
    };

    const handleUserToggledAudio = ({ userId, hasAudio }) => {
      setParticipants((prev) =>
        prev.map((p) => (p.id === userId ? { ...p, hasAudio } : p))
      );
    };

    const handleScreenShareStarted = ({ userId }) => {
      setParticipants((prev) =>
        prev.map((p) => (p.id === userId ? { ...p, isScreenSharing: true } : p))
      );
      const userObj = participants.find((p) => p.id === userId);
      addSystemMessage(`${userObj ? userObj.name : 'A participant'} started screen sharing`);
    };

    const handleScreenShareStopped = ({ userId }) => {
      setParticipants((prev) =>
        prev.map((p) => (p.id === userId ? { ...p, isScreenSharing: false } : p))
      );
      const userObj = participants.find((p) => p.id === userId);
      addSystemMessage(`${userObj ? userObj.name : 'A participant'} stopped screen sharing`);
    };

    const handleHostMutedLocal = () => {
      if (isMicEnabled) {
        toggleMic();
        addToast('Host Action', 'The host has muted your microphone.', 'warning');
      }
    };

    const handleHostKickedLocal = () => {
      addToast('Kicked', 'You were removed from the meeting by the host.', 'danger');
      leaveMeeting();
    };

    // Register listeners
    socketService.on('chat-message', handleChat);
    socketService.on('file-shared', handleFile);
    socketService.on('whiteboard-update', handleWhiteboardUpdate);
    socketService.on('whiteboard-clear', handleWhiteboardClear);
    socketService.on('user-toggle-video', handleUserToggledVideo);
    socketService.on('user-toggle-audio', handleUserToggledAudio);
    socketService.on('user-screen-share-started', handleScreenShareStarted);
    socketService.on('user-screen-share-stopped', handleScreenShareStopped);
    socketService.on('host-muted-you', handleHostMutedLocal);
    socketService.on('host-kicked-you', handleHostKickedLocal);

    return () => {
      socketService.off('chat-message', handleChat);
      socketService.off('file-shared', handleFile);
      socketService.off('whiteboard-update', handleWhiteboardUpdate);
      socketService.off('whiteboard-clear', handleWhiteboardClear);
      socketService.off('user-toggle-video', handleUserToggledVideo);
      socketService.off('user-toggle-audio', handleUserToggledAudio);
      socketService.off('user-screen-share-started', handleScreenShareStarted);
      socketService.off('user-screen-share-stopped', handleScreenShareStopped);
      socketService.off('host-muted-you', handleHostMutedLocal);
      socketService.off('host-kicked-you', handleHostKickedLocal);
    };
  }, [isDemoMode, activeMeeting, isMicEnabled]);

  return (
    <MeetingContext.Provider
      value={{
        activeMeeting,
        localStream,
        screenStream,
        isScreenSharing,
        isMicEnabled,
        isCamEnabled,
        selectedMic,
        setSelectedMic,
        selectedCam,
        setSelectedCam,
        selectedSpeaker,
        setSelectedSpeaker,
        videoQuality,
        setVideoQuality,
        activePanel,
        setActivePanel,
        toasts,
        addToast,
        removeToast,
        participants,
        messages,
        sharedFiles,
        whiteboardHistory,
        isDemoMode,
        signalingServerUrl,
        configureSignaling,
        startMeeting,
        joinMeeting,
        leaveMeeting,
        toggleMic,
        toggleCam,
        toggleScreenShare,
        muteParticipant,
        removeParticipant,
        makeHost,
        sendMessage,
        shareFile,
        updateWhiteboard,
        clearWhiteboard,
        setWhiteboardSyncCallback,
        addSystemMessage
      }}
    >
      {children}
    </MeetingContext.Provider>
  );
};

export const useMeeting = () => {
  const context = useContext(MeetingContext);
  if (!context) {
    throw new Error('useMeeting must be used within a MeetingProvider');
  }
  return context;
};
