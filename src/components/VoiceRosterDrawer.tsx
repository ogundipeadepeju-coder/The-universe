import { useState } from 'react';
import {
  Banknote,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  OFFICE_DEFINITIONS,
  formatNaira,
  type ChatEntry,
  type DirectMessageEntry,
  type PlayerState,
} from '../shared/types.ts';

interface VoiceRosterDrawerProps {
  open: boolean;
  onClose: () => void;
  roomCode: string;
  localPlayerId: string | null;
  nairaBalance: number;
  players: PlayerState[];
  chatEntries: ChatEntry[];
  directMessages: DirectMessageEntry[];
  isPeerMuted: (peerId: string) => boolean;
  onTogglePeerMute: (peerId: string) => void;
  onSendChat: (text: string) => void;
  onSendDirectMessage: (toId: string, text: string) => void;
  onSendMoney: (toId: string, amount: number, note?: string) => void;
}

const QUICK_AMOUNTS = [250000, 500000, 1000000, 5000000];

export function VoiceRosterDrawer({
  open,
  onClose,
  roomCode,
  localPlayerId,
  nairaBalance,
  players,
  chatEntries,
  directMessages,
  isPeerMuted,
  onTogglePeerMute,
  onSendChat,
  onSendDirectMessage,
  onSendMoney,
}: VoiceRosterDrawerProps) {
  const [tab, setTab] = useState<'citizens' | 'chat' | 'dm'>('citizens');
  const [chatText, setChatText] = useState('');
  const [selectedPeerId, setSelectedPeerId] = useState<string | null>(null);
  const [dmText, setDmText] = useState('');
  const [transferAmount, setTransferAmount] = useState('500000');
  const [transferNote, setTransferNote] = useState('');

  if (!open) return null;

  const remotePlayers = players.filter((p) => p.id !== localPlayerId);
  const activePeer =
    remotePlayers.find((p) => p.id === selectedPeerId) || remotePlayers[0] || null;

  const peerThread = activePeer
    ? directMessages.filter(
        (m) =>
          (m.fromId === localPlayerId && m.toId === activePeer.id) ||
          (m.fromId === activePeer.id && m.toId === localPlayerId),
      )
    : [];

  const getOfficeBadge = (officeId: PlayerState['officeTitle']) => {
    if (!officeId) return null;
    return OFFICE_DEFINITIONS.find((o) => o.id === officeId) || null;
  };

  const handleOpenDm = (peerId: string) => {
    setSelectedPeerId(peerId);
    setTab('dm');
  };

  const handleTransfer = () => {
    if (!activePeer) return;
    const numeric = Math.floor(Number(transferAmount.replace(/[^0-9]/g, '')));
    if (!Number.isFinite(numeric) || numeric < 1000 || numeric > nairaBalance) return;
    onSendMoney(activePeer.id, numeric, transferNote.trim() || undefined);
    setTransferNote('');
  };

  return (
    <aside className="fixed top-16 right-4 bottom-24 z-30 w-[340px] max-w-[calc(100vw-2rem)] flex flex-col rounded-2xl bg-slate-950/95 border border-white/15 shadow-2xl overflow-hidden text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-slate-900/90">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-white truncate">Citizens & Comms</h3>
          <p className="text-[11px] text-slate-400 truncate">
            World: {roomCode} · {players.length} online
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
          aria-label="Close Citizens Panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1 p-2 border-b border-white/10 bg-slate-900/50">
        <button
          type="button"
          onClick={() => setTab('citizens')}
          className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
            tab === 'citizens'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-800/80 text-slate-300 hover:text-white'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>People</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('dm')}
          className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
            tab === 'dm'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-800/80 text-slate-300 hover:text-white'
          }`}
        >
          <Banknote className="w-3.5 h-3.5" />
          <span>DM & ₦</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('chat')}
          className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
            tab === 'chat'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-800/80 text-slate-300 hover:text-white'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>City Chat</span>
        </button>
      </div>

      {/* Citizens List */}
      {tab === 'citizens' && (
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {players.map((p) => {
            const isLocal = p.id === localPlayerId;
            const muted = !isLocal && isPeerMuted(p.id);
            const badge = getOfficeBadge(p.officeTitle);
            return (
              <div
                key={p.id}
                className="p-2.5 rounded-xl bg-slate-900/90 border border-white/10 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-8 h-8 rounded-lg border border-white/20 flex items-center justify-center text-xs font-bold text-white shrink-0"
                    style={{ backgroundColor: p.avatar.accentColor }}
                  >
                    {p.avatar.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                      <span>{p.avatar.name}</span>
                      {isLocal && <span className="text-[10px] text-emerald-400 font-semibold">(You)</span>}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate flex items-center gap-1.5">
                      {badge && (
                        <span className="font-semibold" style={{ color: badge.badgeColor }}>
                          {badge.badgeLabel}
                        </span>
                      )}
                      {p.insideHomeId ? <span>Inside Home</span> : p.vehicleId ? <span>Driving</span> : <span>Exploring</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {p.micEnabled ? (
                    <Mic
                      className={`w-3.5 h-3.5 ${
                        p.speakingLevel > 0.12 ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    />
                  ) : (
                    <MicOff className="w-3.5 h-3.5 text-slate-600" />
                  )}
                  {!isLocal && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleOpenDm(p.id)}
                        className="px-2 py-1 rounded-md bg-emerald-700/80 hover:bg-emerald-600 text-[10px] font-semibold text-white cursor-pointer whitespace-nowrap"
                        title="Text or Send Money"
                      >
                        DM / ₦
                      </button>
                      <button
                        type="button"
                        onClick={() => onTogglePeerMute(p.id)}
                        className="p-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        title={muted ? 'Unmute voice' : 'Mute voice'}
                      >
                        {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
          {remotePlayers.length === 0 && (
            <div className="p-3 rounded-xl bg-slate-900/60 border border-dashed border-white/12 text-[11px] text-slate-400 text-center">
              Open a second browser tab on this same world code (<strong className="text-slate-200">{roomCode}</strong>) to text, send Naira, and talk live with another player.
            </div>
          )}
        </div>
      )}

      {/* Direct Message & Send Naira */}
      {tab === 'dm' && (
        <div className="flex-1 flex flex-col min-h-0">
          {remotePlayers.length === 0 ? (
            <div className="flex-1 flex items-center justify-center p-5 text-center text-xs text-slate-400">
              No other players are currently online in <strong className="text-slate-200 mx-1">{roomCode}</strong>. When another player joins, you can privately text them and send Naira (₦) here.
            </div>
          ) : (
            <>
              {/* Recipient Picker */}
              <div className="px-3 py-2 border-b border-white/10 bg-slate-900/70">
                <label className="text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                  Recipient
                </label>
                <select
                  value={activePeer?.id || ''}
                  onChange={(e) => setSelectedPeerId(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-400"
                >
                  {remotePlayers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.avatar.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Send Money Box */}
              <div className="px-3 py-2.5 border-b border-white/10 bg-emerald-950/30 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-emerald-300 flex items-center gap-1">
                    <Banknote className="w-3.5 h-3.5" />
                    Send Naira (₦)
                  </span>
                  <span className="text-slate-400 tabular-nums">Bal: {formatNaira(nairaBalance)}</span>
                </div>
                <div className="flex gap-1">
                  {QUICK_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setTransferAmount(String(amt))}
                      className="flex-1 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-white/10 text-[10px] font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
                    >
                      {formatNaira(amt)}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    min={1000}
                    step={50000}
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    placeholder="Amount ₦"
                    className="w-28 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-xs text-white tabular-nums focus:outline-none focus:border-emerald-400"
                  />
                  <input
                    type="text"
                    maxLength={60}
                    value={transferNote}
                    onChange={(e) => setTransferNote(e.target.value)}
                    placeholder="Note (optional)"
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                  />
                  <button
                    type="button"
                    onClick={handleTransfer}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    Send ₦
                  </button>
                </div>
              </div>

              {/* Private Thread */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {peerThread.length === 0 ? (
                  <div className="text-center text-[11px] text-slate-500 pt-6">
                    Start a private conversation with {activePeer?.avatar.name}.
                  </div>
                ) : (
                  peerThread.map((m) => {
                    const mine = m.fromId === localPlayerId;
                    return (
                      <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                        <div
                          className={`max-w-[85%] px-3 py-2 rounded-xl text-xs ${
                            m.amountNaira
                              ? 'bg-emerald-900/80 border border-emerald-500/40 text-emerald-100'
                              : mine
                                ? 'bg-sky-700 text-white'
                                : 'bg-slate-800 text-slate-100'
                          }`}
                        >
                          {m.amountNaira ? (
                            <div className="font-bold text-emerald-300 text-[11px] mb-0.5">
                              {mine ? `Sent ${formatNaira(m.amountNaira)}` : `Received ${formatNaira(m.amountNaira)}`}
                            </div>
                          ) : null}
                          <p className="break-words">{m.text}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* DM Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = dmText.trim();
                  if (!text || !activePeer) return;
                  onSendDirectMessage(activePeer.id, text);
                  setDmText('');
                }}
                className="p-2.5 border-t border-white/10 bg-slate-900/90 flex gap-2"
              >
                <input
                  type="text"
                  maxLength={180}
                  value={dmText}
                  onChange={(e) => setDmText(e.target.value)}
                  placeholder={`Message ${activePeer?.avatar.name || ''}...`}
                  className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                />
                <button
                  type="submit"
                  className="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                  aria-label="Send Direct Message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* Public City Chat */}
      {tab === 'chat' && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {chatEntries.length === 0 ? (
              <div className="text-center text-xs text-slate-500 pt-8">
                No city messages yet. Say hello!
              </div>
            ) : (
              chatEntries.map((entry) => (
                <div key={entry.id} className="p-2.5 rounded-xl bg-slate-900/85 border border-white/8 text-xs">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="font-bold" style={{ color: entry.accentColor }}>
                      {entry.playerName}
                    </span>
                    {entry.officeBadge && (
                      <span className="text-[10px] font-semibold text-amber-300">
                        [{entry.officeBadge}]
                      </span>
                    )}
                  </div>
                  <p className="text-slate-200 break-words">{entry.text}</p>
                </div>
              ))
            )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const text = chatText.trim();
              if (!text) return;
              onSendChat(text);
              setChatText('');
            }}
            className="p-2.5 border-t border-white/10 bg-slate-900/90 flex gap-2"
          >
            <input
              type="text"
              maxLength={140}
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Send city-wide message..."
              className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
            <button
              type="submit"
              className="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
              aria-label="Send City Message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </aside>
  );
}
