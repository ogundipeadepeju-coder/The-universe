export interface VoicePeerState {
  pc: RTCPeerConnection;
  stream: MediaStream | null;
  audioEl: HTMLAudioElement | null;
  gainNode: GainNode | null;
  pannerNode: StereoPannerNode | null;
  muted: boolean;
  connected: boolean;
}

export type VoiceMode = 'live' | 'ptt' | 'muted';

interface VoiceCallbacks {
  sendSignal: (msg: {
    type: 'rtc:offer' | 'rtc:answer' | 'rtc:ice';
    toId: string;
    sdp?: unknown;
    candidate?: unknown;
  }) => void;
  onVoiceLevel: (level: number, micActive: boolean) => void;
  onError: (message: string | null) => void;
  onPeerStatusChange: () => void;
}

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export class VoiceCommunicator {
  private callbacks: VoiceCallbacks;
  private localStream: MediaStream | null = null;
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private meterInterval: number | null = null;

  private peers = new Map<string, VoicePeerState>();
  private mutedPeers = new Set<string>();
  private localId: string | null = null;

  private mode: VoiceMode = 'muted';
  private pttPressed = false;
  private spatialEnabled = true;
  private speakerDeafened = false;
  private lastSentLevel = 0;
  private lastSentActive = false;

  constructor(callbacks: VoiceCallbacks) {
    this.callbacks = callbacks;
  }

  public setLocalId(id: string): void {
    this.localId = id;
  }

  public getMode(): VoiceMode {
    return this.mode;
  }

  public isSpatialEnabled(): boolean {
    return this.spatialEnabled;
  }

  public setSpatialEnabled(enabled: boolean): void {
    this.spatialEnabled = enabled;
  }

  public isDeafened(): boolean {
    return this.speakerDeafened;
  }

  public setDeafened(deafened: boolean): void {
    this.speakerDeafened = deafened;
    for (const peer of this.peers.values()) {
      if (peer.gainNode) {
        peer.gainNode.gain.value = deafened || peer.muted ? 0 : 1;
      }
      if (peer.audioEl && !peer.gainNode) {
        peer.audioEl.muted = deafened || peer.muted;
      }
    }
  }

  public isMicActuallyTransmitting(): boolean {
    if (!this.localStream) return false;
    if (this.mode === 'live') return true;
    if (this.mode === 'ptt') return this.pttPressed;
    return false;
  }

  public async setMode(nextMode: VoiceMode): Promise<boolean> {
    if (nextMode === 'muted') {
      this.mode = 'muted';
      this.pttPressed = false;
      this.applyTrackEnabledState();
      this.callbacks.onVoiceLevel(0, false);
      return true;
    }

    const ok = await this.ensureMicrophone();
    if (!ok) {
      this.mode = 'muted';
      return false;
    }

    this.mode = nextMode;
    this.applyTrackEnabledState();
    this.callbacks.onError(null);
    return true;
  }

  public async setPttPressed(pressed: boolean): Promise<void> {
    if (pressed && this.mode === 'muted') {
      const ok = await this.ensureMicrophone();
      if (!ok) return;
      this.mode = 'ptt';
    }
    this.pttPressed = pressed;
    this.applyTrackEnabledState();
    if (!this.isMicActuallyTransmitting()) {
      this.callbacks.onVoiceLevel(0, false);
    }
  }

  public isPeerMuted(peerId: string): boolean {
    return this.mutedPeers.has(peerId);
  }

  public togglePeerMute(peerId: string): boolean {
    if (this.mutedPeers.has(peerId)) {
      this.mutedPeers.delete(peerId);
    } else {
      this.mutedPeers.add(peerId);
    }
    const peer = this.peers.get(peerId);
    if (peer) {
      peer.muted = this.mutedPeers.has(peerId);
      if (peer.gainNode) {
        peer.gainNode.gain.value = peer.muted || this.speakerDeafened ? 0 : 1;
      }
    }
    this.callbacks.onPeerStatusChange();
    return this.mutedPeers.has(peerId);
  }

  public getConnectedPeerCount(): number {
    let count = 0;
    for (const peer of this.peers.values()) {
      if (peer.connected) count += 1;
    }
    return count;
  }

  private ensureAudioContext(): AudioContext | null {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  private async ensureMicrophone(): Promise<boolean> {
    if (this.localStream) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.callbacks.onError('Microphone API unavailable in this browser context.');
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });
      this.localStream = stream;

      const ctx = this.ensureAudioContext();
      if (ctx) {
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        this.analyser = analyser;
        this.freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      }

      // Attach local tracks to existing peer connections and renegotiate
      for (const [peerId, peer] of this.peers.entries()) {
        const senders = peer.pc.getSenders();
        stream.getAudioTracks().forEach((track) => {
          if (!senders.some((s) => s.track === track)) {
            peer.pc.addTrack(track, stream);
          }
        });
        if (this.localId && this.localId < peerId) {
          this.createAndSendOffer(peerId, peer.pc).catch(() => {});
        }
      }

      this.startMeter();
      return true;
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone permission denied. Allow mic access in browser settings to speak.'
          : 'No microphone detected. You can still hear others and use text chat.';
      this.callbacks.onError(msg);
      return false;
    }
  }

  private applyTrackEnabledState(): void {
    const active = this.isMicActuallyTransmitting();
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((t) => {
        t.enabled = active;
      });
    }
    if (active !== this.lastSentActive) {
      this.lastSentActive = active;
      this.callbacks.onVoiceLevel(active ? this.lastSentLevel : 0, active);
    }
  }

  private startMeter(): void {
    if (this.meterInterval !== null) return;
    this.meterInterval = window.setInterval(() => {
      const active = this.isMicActuallyTransmitting();
      if (!active || !this.analyser || !this.freqData) {
        if (this.lastSentLevel > 0.02 || this.lastSentActive !== active) {
          this.lastSentLevel = 0;
          this.lastSentActive = active;
          this.callbacks.onVoiceLevel(0, active);
        }
        return;
      }

      this.analyser.getByteTimeDomainData(this.freqData);
      let sumSq = 0;
      for (let i = 0; i < this.freqData.length; i++) {
        const v = (this.freqData[i] - 128) / 128;
        sumSq += v * v;
      }
      const rms = Math.sqrt(sumSq / this.freqData.length);
      const normalized = Math.min(1, Math.max(0, (rms - 0.012) * 5.2));
      const smoothed = this.lastSentLevel * 0.45 + normalized * 0.55;

      if (Math.abs(smoothed - this.lastSentLevel) > 0.025 || this.lastSentActive !== active) {
        this.lastSentLevel = smoothed;
        this.lastSentActive = active;
        this.callbacks.onVoiceLevel(Number(smoothed.toFixed(2)), active);
      }
    }, 65);
  }

  public syncPeers(remoteIds: string[]): void {
    const targetSet = new Set(remoteIds);

    // Remove departed peers
    for (const peerId of Array.from(this.peers.keys())) {
      if (!targetSet.has(peerId)) {
        this.removePeer(peerId);
      }
    }

    // Add newly joined peers
    for (const peerId of remoteIds) {
      if (!this.peers.has(peerId)) {
        const peer = this.createPeerConnection(peerId);
        // Deterministic offerer tie-breaker prevents WebRTC glare
        if (this.localId && this.localId < peerId) {
          this.createAndSendOffer(peerId, peer.pc).catch(() => {});
        }
      }
    }
  }

  private createPeerConnection(peerId: string): VoicePeerState {
    const pc = new RTCPeerConnection(ICE_SERVERS);
    const state: VoicePeerState = {
      pc,
      stream: null,
      audioEl: null,
      gainNode: null,
      pannerNode: null,
      muted: this.mutedPeers.has(peerId),
      connected: false,
    };
    this.peers.set(peerId, state);

    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        pc.addTrack(track, this.localStream!);
      });
    } else {
      pc.addTransceiver('audio', { direction: 'recvonly' });
    }

    pc.onicecandidate = (e) => {
      if (e.candidate) {
        this.callbacks.sendSignal({
          type: 'rtc:ice',
          toId: peerId,
          candidate: e.candidate.toJSON(),
        });
      }
    };

    pc.onconnectionstatechange = () => {
      state.connected = pc.connectionState === 'connected';
      this.callbacks.onPeerStatusChange();
    };

    pc.ontrack = (e) => {
      const stream = e.streams[0] || new MediaStream([e.track]);
      state.stream = stream;

      // Hidden muted audio element activates Chrome's WebRTC audio pipeline
      const audioEl = new Audio();
      audioEl.srcObject = stream;
      audioEl.autoplay = true;
      audioEl.muted = true;
      audioEl.play().catch(() => {});
      state.audioEl = audioEl;

      const ctx = this.ensureAudioContext();
      if (ctx) {
        try {
          const src = ctx.createMediaStreamSource(stream);
          const gainNode = ctx.createGain();
          const pannerNode = ctx.createStereoPanner();
          gainNode.gain.value = state.muted || this.speakerDeafened ? 0 : 1;
          src.connect(pannerNode);
          pannerNode.connect(gainNode);
          gainNode.connect(ctx.destination);
          state.gainNode = gainNode;
          state.pannerNode = pannerNode;
        } catch {
          audioEl.muted = state.muted || this.speakerDeafened;
        }
      } else {
        audioEl.muted = state.muted || this.speakerDeafened;
      }
    };

    return state;
  }

  private async createAndSendOffer(peerId: string, pc: RTCPeerConnection): Promise<void> {
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    this.callbacks.sendSignal({
      type: 'rtc:offer',
      toId: peerId,
      sdp: pc.localDescription,
    });
  }

  public async handleOffer(fromId: string, sdp: RTCSessionDescriptionInit): Promise<void> {
    let peer = this.peers.get(fromId);
    if (!peer) {
      peer = this.createPeerConnection(fromId);
    }
    try {
      await peer.pc.setRemoteDescription(new RTCSessionDescription(sdp));
      const answer = await peer.pc.createAnswer();
      await peer.pc.setLocalDescription(answer);
      this.callbacks.sendSignal({
        type: 'rtc:answer',
        toId: fromId,
        sdp: peer.pc.localDescription,
      });
    } catch {
      // Ignore signaling race
    }
  }

  public async handleAnswer(fromId: string, sdp: RTCSessionDescriptionInit): Promise<void> {
    const peer = this.peers.get(fromId);
    if (!peer) return;
    try {
      await peer.pc.setRemoteDescription(new RTCSessionDescription(sdp));
    } catch {
      // Ignore signaling race
    }
  }

  public async handleIce(fromId: string, candidate: RTCIceCandidateInit): Promise<void> {
    const peer = this.peers.get(fromId);
    if (!peer) return;
    try {
      await peer.pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch {
      // Ignore invalid/late ICE candidate
    }
  }

  // Updates 3D proximity gain & stereo panning for every remote voice stream
  public updateSpatialAudio(
    listenerPos: { x: number; z: number; yaw: number },
    remotePositions: Map<string, { x: number; z: number }>,
  ): void {
    const rightX = Math.cos(listenerPos.yaw);
    const rightZ = -Math.sin(listenerPos.yaw);

    for (const [peerId, peer] of this.peers.entries()) {
      const pos = remotePositions.get(peerId);
      if (!pos || !peer.gainNode || !peer.pannerNode) continue;

      if (this.speakerDeafened || peer.muted) {
        peer.gainNode.gain.value = 0;
        continue;
      }

      if (!this.spatialEnabled) {
        peer.gainNode.gain.value = 1;
        peer.pannerNode.pan.value = 0;
        continue;
      }

      const dx = pos.x - listenerPos.x;
      const dz = pos.z - listenerPos.z;
      const dist = Math.hypot(dx, dz);

      // Full volume within 5m, smooth rolloff up to 28m
      const maxDist = 28;
      const minDist = 5;
      let gain = 1;
      if (dist > minDist) {
        gain = Math.max(0.06, 1 - (dist - minDist) / (maxDist - minDist));
      }
      peer.gainNode.gain.value = gain;

      if (dist > 0.1) {
        const dot = (dx * rightX + dz * rightZ) / dist;
        peer.pannerNode.pan.value = Math.max(-0.85, Math.min(0.85, dot));
      } else {
        peer.pannerNode.pan.value = 0;
      }
    }
  }

  private removePeer(peerId: string): void {
    const peer = this.peers.get(peerId);
    if (!peer) return;
    peer.pc.close();
    if (peer.audioEl) {
      peer.audioEl.pause();
      peer.audioEl.srcObject = null;
    }
    this.peers.delete(peerId);
    this.callbacks.onPeerStatusChange();
  }

  public dispose(): void {
    if (this.meterInterval !== null) {
      window.clearInterval(this.meterInterval);
      this.meterInterval = null;
    }
    for (const peerId of Array.from(this.peers.keys())) {
      this.removePeer(peerId);
    }
    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => t.stop());
      this.localStream = null;
    }
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }
}
