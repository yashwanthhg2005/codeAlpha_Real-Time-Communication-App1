import socketService from './SocketService';

class WebRTCManager {
  constructor() {
    this.localStream = null;
    this.screenStream = null;
    this.peerConnections = new Map(); // userId -> RTCPeerConnection
    this.onStreamAdded = null; // callback (userId, stream, isScreenShare)
    this.onStreamRemoved = null; // callback (userId)
    this.onConnectionStateChange = null; // callback (userId, state)
    
    this.iceServers = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    };
  }

  // Request access to local camera/microphone
  async getLocalStream(audio = true, video = true) {
    if (this.localStream) {
      return this.localStream;
    }

    try {
      const constraints = {
        audio: audio,
        video: video ? {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        } : false
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.localStream = stream;
      return stream;
    } catch (e) {
      console.error('[WebRTCManager] Failed to get user media:', e);
      throw e;
    }
  }

  stopLocalStream() {
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
      this.localStream = null;
    }
    this.stopScreenShare();
  }

  // Toggle local tracks
  setAudioEnabled(enabled) {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = enabled;
      });
    }
  }

  setVideoEnabled(enabled) {
    if (this.localStream) {
      this.localStream.getVideoTracks().forEach((track) => {
        track.enabled = enabled;
      });
    }
  }

  // Start screen share
  async startScreenShare() {
    if (this.screenStream) return this.screenStream;

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
      this.screenStream = stream;
      
      // If we have peer connections, replace video tracks
      this.peerConnections.forEach((pc) => {
        const senders = pc.getSenders();
        const videoSender = senders.find((s) => s.track && s.track.kind === 'video');
        const screenTrack = stream.getVideoTracks()[0];
        if (videoSender && screenTrack) {
          videoSender.replaceTrack(screenTrack);
        }
      });

      // Handle when user stops sharing via browser bar
      stream.getVideoTracks()[0].onended = () => {
        this.stopScreenShare();
      };

      return stream;
    } catch (e) {
      console.error('[WebRTCManager] Error sharing screen:', e);
      throw e;
    }
  }

  // Stop screen share
  stopScreenShare() {
    if (this.screenStream) {
      this.screenStream.getTracks().forEach((track) => track.stop());
      this.screenStream = null;
      
      // Revert back to local camera track if peer connections exist
      if (this.localStream) {
        const cameraTrack = this.localStream.getVideoTracks()[0];
        if (cameraTrack) {
          this.peerConnections.forEach((pc) => {
            const senders = pc.getSenders();
            const videoSender = senders.find((s) => s.track && s.track.kind === 'video');
            if (videoSender) {
              videoSender.replaceTrack(cameraTrack);
            }
          });
        }
      }
    }
  }

  // Initialize WebRTC signaling hooks (called when connected to actual Socket server)
  setupSignaling(roomId, localUserId) {
    socketService.on('user-joined', async ({ userId }) => {
      console.log(`[WebRTC] User joined: ${userId}, creating offer...`);
      const pc = this.createPeerConnection(userId, roomId, localUserId);
      
      // Add local tracks
      if (this.localStream) {
        this.localStream.getTracks().forEach((track) => {
          pc.addTrack(track, this.localStream);
        });
      }

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      
      socketService.emit('offer', { roomId, offer, to: userId });
    });

    socketService.on('offer', async ({ offer, from }) => {
      console.log(`[WebRTC] Offer received from user: ${from}`);
      const pc = this.createPeerConnection(from, roomId, localUserId);
      
      // Add local tracks
      if (this.localStream) {
        this.localStream.getTracks().forEach((track) => {
          pc.addTrack(track, this.localStream);
        });
      }

      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socketService.emit('answer', { roomId, answer, to: from });
    });

    socketService.on('answer', async ({ answer, from }) => {
      console.log(`[WebRTC] Answer received from user: ${from}`);
      const pc = this.peerConnections.get(from);
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
      }
    });

    socketService.on('ice-candidate', async ({ candidate, from }) => {
      const pc = this.peerConnections.get(from);
      if (pc) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      }
    });

    socketService.on('user-left', ({ userId }) => {
      console.log(`[WebRTC] User left: ${userId}`);
      this.closePeerConnection(userId);
    });
  }

  createPeerConnection(userId, roomId, localUserId) {
    if (this.peerConnections.has(userId)) {
      return this.peerConnections.get(userId);
    }

    const pc = new RTCPeerConnection(this.iceServers);
    this.peerConnections.set(userId, pc);

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socketService.emit('ice-candidate', {
          roomId,
          candidate: event.candidate,
          to: userId,
        });
      }
    };

    pc.ontrack = (event) => {
      console.log(`[WebRTC] Received remote track from ${userId}`);
      if (this.onStreamAdded) {
        this.onStreamAdded(userId, event.streams[0], false);
      }
    };

    pc.onconnectionstatechange = () => {
      console.log(`[WebRTC] Connection state with ${userId}: ${pc.connectionState}`);
      if (this.onConnectionStateChange) {
        this.onConnectionStateChange(userId, pc.connectionState);
      }

      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        this.closePeerConnection(userId);
      }
    };

    return pc;
  }

  closePeerConnection(userId) {
    const pc = this.peerConnections.get(userId);
    if (pc) {
      pc.close();
      this.peerConnections.delete(userId);
      if (this.onStreamRemoved) {
        this.onStreamRemoved(userId);
      }
    }
  }

  clearAllConnections() {
    this.peerConnections.forEach((pc) => pc.close());
    this.peerConnections.clear();
    this.stopLocalStream();
  }
}

const webrtcManagerInstance = new WebRTCManager();
export default webrtcManagerInstance;
