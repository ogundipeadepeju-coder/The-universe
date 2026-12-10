import { useState } from 'react';
import { Award, Crown, Megaphone, Vote, X } from 'lucide-react';
import {
  OFFICE_DEFINITIONS,
  type OfficeElectionState,
  type PoliticalOfficeId,
} from '../shared/types.ts';

interface ElectionsDrawerProps {
  open: boolean;
  onClose: () => void;
  localPlayerId: string | null;
  elections: Record<PoliticalOfficeId, OfficeElectionState>;
  onRunForOffice: (officeId: PoliticalOfficeId, slogan: string) => void;
  onVote: (officeId: PoliticalOfficeId, candidateId: string) => void;
  onConclude: (officeId: PoliticalOfficeId) => void;
  onProclaim: (officeId: PoliticalOfficeId, text: string) => void;
  onVisitCivicHall: () => void;
}

export function ElectionsDrawer({
  open,
  onClose,
  localPlayerId,
  elections,
  onRunForOffice,
  onVote,
  onConclude,
  onProclaim,
  onVisitCivicHall,
}: ElectionsDrawerProps) {
  const [selectedOffice, setSelectedOffice] = useState<PoliticalOfficeId>('president');
  const [slogan, setSlogan] = useState('');
  const [proclamation, setProclamation] = useState('');

  if (!open) return null;

  const def = OFFICE_DEFINITIONS.find((o) => o.id === selectedOffice) || OFFICE_DEFINITIONS[0];
  const state = elections[selectedOffice];
  const isHolder = Boolean(localPlayerId && state?.holderId === localPlayerId);
  const isCandidate = Boolean(
    localPlayerId && state?.candidates.some((c) => c.playerId === localPlayerId),
  );
  const myVote = localPlayerId ? state?.voters?.[localPlayerId] : undefined;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-3 sm:p-5">
      <div className="w-full max-w-2xl max-h-[86vh] flex flex-col rounded-2xl bg-slate-950/96 border border-white/15 shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-slate-900/90">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
              <Crown className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-white truncate">
                Civic & Royal Elections
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Elect President, Governor, Senator, High Chief & King (Oba) with 3D regalia
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onVisitCivicHall();
                onClose();
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap cursor-pointer"
            >
              Civic Hall
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Close Elections"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Office Selector */}
        <div className="flex items-center gap-1.5 px-5 py-2.5 border-b border-white/10 bg-slate-900/60 overflow-x-auto">
          {OFFICE_DEFINITIONS.map((office) => {
            const active = selectedOffice === office.id;
            return (
              <button
                key={office.id}
                type="button"
                onClick={() => setSelectedOffice(office.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {office.badgeLabel}
              </button>
            );
          })}
        </div>

        {/* Selected Office Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: def.badgeColor }}>
                {def.jurisdiction}
              </div>
              <h3 className="text-base font-bold text-white mt-0.5">{def.title}</h3>
            </div>
            <div className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Current Holder</div>
              <div className="font-bold text-amber-300 flex items-center gap-1.5 mt-0.5">
                <Award className="w-3.5 h-3.5" />
                <span>{state?.holderName || 'Vacant Seat'}</span>
              </div>
            </div>
          </div>

          {/* Proclamation panel for office holder */}
          {isHolder && (
            <div className="p-4 rounded-xl bg-amber-950/35 border border-amber-500/40 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Megaphone className="w-4 h-4" />
                <span>Issue Official {def.badgeLabel} Proclamation</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={140}
                  value={proclamation}
                  onChange={(e) => setProclamation(e.target.value)}
                  placeholder="Broadcast a city-wide announcement to all citizens..."
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => {
                    const text = proclamation.trim();
                    if (!text) return;
                    onProclaim(selectedOffice, text);
                    setProclamation('');
                  }}
                  className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  Broadcast
                </button>
              </div>
            </div>
          )}

          {/* Run for Office */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10 space-y-2.5">
            <div className="text-xs font-bold text-white">
              {isCandidate ? 'You are on the ballot — update your slogan' : `Declare Candidacy for ${def.badgeLabel}`}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={80}
                value={slogan}
                onChange={(e) => setSlogan(e.target.value)}
                placeholder={`e.g. Prosperity & modern roads for all!`}
                className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
              />
              <button
                type="button"
                onClick={() => {
                  onRunForOffice(
                    selectedOffice,
                    slogan.trim() || `Progress & unity under ${def.badgeLabel}!`,
                  );
                  setSlogan('');
                }}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                {isCandidate ? 'Update' : 'Run Now'}
              </button>
            </div>
          </div>

          {/* Ballot List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Active Ballot ({state?.candidates.length || 0})
              </h4>
              {state && state.candidates.length > 0 && (
                <button
                  type="button"
                  onClick={() => onConclude(selectedOffice)}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Conclude Poll & Crown Winner
                </button>
              )}
            </div>

            {!state || state.candidates.length === 0 ? (
              <div className="p-5 rounded-xl bg-slate-900/60 border border-dashed border-white/15 text-center text-xs text-slate-400">
                No candidates on the ballot yet. Declare your candidacy above to open voting.
              </div>
            ) : (
              <div className="space-y-2">
                {state.candidates.map((cand) => {
                  const votedFor = myVote === cand.playerId;
                  return (
                    <div
                      key={cand.playerId}
                      className="p-3.5 rounded-xl bg-slate-900/90 border border-white/10 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">{cand.playerName}</div>
                        <div className="text-xs text-slate-400 truncate">“{cand.slogan}”</div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-bold text-emerald-300 tabular-nums">
                          {cand.votes} {cand.votes === 1 ? 'vote' : 'votes'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onVote(selectedOffice, cand.playerId)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                            votedFor
                              ? 'bg-emerald-700 text-white border border-emerald-400/50'
                              : 'bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white'
                          }`}
                        >
                          <Vote className="w-3.5 h-3.5" />
                          <span>{votedFor ? 'Voted' : 'Vote'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
