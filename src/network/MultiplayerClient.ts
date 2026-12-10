import type {
  AvatarConfig,
  HomeId,
  LifeAnimation,
  PetSpeciesId,
  TimeOfDay,
  VehicleModelId,
  WalletSyncPayload,
  WsClientMessage,
  WsServerMessage,
} from '../shared/types.ts';

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private room: string;
  private avatar: AvatarConfig;
  private wallet: Partial<WalletSyncPayload>;
  private closedByUser = false;
  private reconnectTimer: number | null = null;
  private onMessage: (msg: WsServerMessage) => void;
  private onStatusChange: (status: 'connecting' | 'connected' | 'reconnecting') => void;

  constructor(
    room: string,
    avatar: AvatarConfig,
    wallet: Partial<WalletSyncPayload>,
    onMessage: (msg: WsServerMessage) => void,
    onStatusChange: (status: 'connecting' | 'connected' | 'reconnecting') => void,
  ) {
    this.room = room;
    this.avatar = avatar;
    this.wallet = wallet;
    this.onMessage = onMessage;
    this.onStatusChange = onStatusChange;
  }

  public connect(): void {
    this.closedByUser = false;
    this.openSocket();
  }

  private openSocket(): void {
    if (this.closedByUser) return;
    this.onStatusChange(this.ws ? 'reconnecting' : 'connecting');

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${proto}//${window.location.host}/ws`;
    const ws = new WebSocket(url);
    this.ws = ws;

    ws.onopen = () => {
      this.onStatusChange('connected');
      this.send({
        type: 'player:join',
        room: this.room,
        avatar: this.avatar,
        wallet: this.wallet,
      });
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data as string) as WsServerMessage;
        this.onMessage(data);
      } catch {
        // Ignore malformed payload
      }
    };

    ws.onclose = () => {
      this.ws = null;
      if (!this.closedByUser) {
        this.onStatusChange('reconnecting');
        this.reconnectTimer = window.setTimeout(() => this.openSocket(), 1500);
      }
    };

    ws.onerror = () => {
      ws.close();
    };
  }

  public send(msg: WsClientMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  public updateWalletCache(wallet: Partial<WalletSyncPayload>): void {
    this.wallet = { ...this.wallet, ...wallet };
  }

  public switchRoom(
    room: string,
    avatar: AvatarConfig,
    wallet?: Partial<WalletSyncPayload>,
  ): void {
    this.room = room;
    this.avatar = avatar;
    if (wallet) this.wallet = wallet;
    this.send({
      type: 'player:join',
      room,
      avatar,
      wallet: this.wallet,
    });
  }

  public updateAvatar(avatar: AvatarConfig): void {
    this.avatar = avatar;
    this.send({ type: 'player:avatar', avatar });
  }

  public sendMove(payload: {
    x: number;
    y: number;
    z: number;
    rotY: number;
    vx: number;
    vz: number;
    anim: LifeAnimation;
    seatId: string | null;
    vehicleId: VehicleModelId | null;
    vehicleColor: string;
    activePetId: PetSpeciesId | null;
    insideHomeId: HomeId | null;
  }): void {
    this.send({ type: 'player:move', ...payload });
  }

  public sendEmote(anim: LifeAnimation): void {
    this.send({ type: 'player:emote', anim });
  }

  public sendChat(text: string): void {
    this.send({ type: 'player:chat', text });
  }

  public sendDirectMessage(toId: string, text: string): void {
    this.send({ type: 'player:dm', toId, text });
  }

  public sendMoney(toId: string, amount: number, note?: string): void {
    this.send({ type: 'player:send_money', toId, amount, note });
  }

  public sendVoiceLevel(speakingLevel: number, micEnabled: boolean): void {
    this.send({ type: 'player:voice_level', speakingLevel, micEnabled });
  }

  public sendTimeOfDay(timeOfDay: TimeOfDay): void {
    this.send({ type: 'world:time_of_day', timeOfDay });
  }

  public dispose(): void {
    this.closedByUser = true;
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
