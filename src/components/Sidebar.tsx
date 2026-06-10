import { useState, useRef, useEffect } from 'react';
import {
  ChevronDown, Plus, MessageSquare, Check,
  Upload, Layers, X, Menu, Shield, UserPlus, Users,
} from 'lucide-react';
import type { Session, UploadResult } from '../types';
import { DocumentUpload } from './DocumentUpload';

interface Props {
  users: string[];
  activeUserId: string;
  onSwitchUser: (id: string) => void;
  onAddUser: (id: string) => void;
  sessions: Session[];
  activeSessionId: string;
  onSessionSelect: (id: string) => void;
  onNewSession: () => void;
  uploadedDocs: UploadResult[];
  uploadLoading: boolean;
  uploadError: string | null;
  onUpload: (file: File, refFile?: File | null) => Promise<void>;
}

function UserDropdown({ users, activeUserId, onSwitchUser, onAddUser }: {
  users: string[];
  activeUserId: string;
  onSwitchUser: (id: string) => void;
  onAddUser: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newUser, setNewUser] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setAdding(false);
        setNewUser('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (adding) inputRef.current?.focus();
  }, [adding]);

  const commitAdd = () => {
    const id = newUser.trim();
    if (!id) return;
    onAddUser(id);
    setNewUser('');
    setAdding(false);
    setOpen(false);
  };

  const initials = (id: string) => id.slice(0, 2).toUpperCase();

  return (
    <div ref={ref} className="relative">
      {/* Trigger */}
      <button
        onClick={() => { setOpen((v) => !v); setAdding(false); }}
        className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-brand-200 hover:border-brand-400 transition-all group shadow-sm"
      >
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm"
          style={{ background: 'linear-gradient(135deg, #003087 0%, #a3005a 100%)' }}
        >
          {initials(activeUserId)}
        </div>
        <div className="flex-1 min-w-0 text-left">
          <p className="text-sm font-bold text-brand-900 truncate">{activeUserId}</p>
          <p className="text-[10px] text-brand-400 font-medium flex items-center gap-1">
            <Users className="w-2.5 h-2.5" />
            {users.length} user{users.length !== 1 ? 's' : ''}
          </p>
        </div>
        <ChevronDown className={`w-4 h-4 text-brand-400 transition-transform shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl border border-gray-200 shadow-xl z-50 overflow-hidden">
          {/* User list */}
          <div className="py-1 max-h-48 overflow-y-auto">
            {users.map((uid) => (
              <button
                key={uid}
                onClick={() => { onSwitchUser(uid); setOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors ${
                  uid === activeUserId ? 'bg-brand-50' : 'hover:bg-gray-50'
                }`}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                  style={{ background: 'linear-gradient(135deg, #003087 0%, #a3005a 100%)' }}
                >
                  {initials(uid)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{uid}</p>
                </div>
                {uid === activeUserId && <Check className="w-4 h-4 text-brand-600 shrink-0" />}
              </button>
            ))}
          </div>

          <div className="border-t border-gray-100" />

          {/* Add user row */}
          {adding ? (
            <div className="flex items-center gap-2 px-3 py-2.5">
              <UserPlus className="w-4 h-4 text-brand-500 shrink-0" />
              <input
                ref={inputRef}
                value={newUser}
                onChange={(e) => setNewUser(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitAdd();
                  if (e.key === 'Escape') { setAdding(false); setNewUser(''); }
                }}
                placeholder="Enter user ID…"
                className="flex-1 text-sm outline-none text-gray-800 placeholder-gray-400"
              />
              <button onClick={commitAdd} disabled={!newUser.trim()} className="text-brand-600 hover:text-brand-800 disabled:opacity-40">
                <Check className="w-4 h-4" />
              </button>
              <button onClick={() => { setAdding(false); setNewUser(''); }} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAdding(true)}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold text-brand-600 hover:bg-brand-50 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              Add / switch user
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function Sidebar({
  users, activeUserId, onSwitchUser, onAddUser,
  sessions, activeSessionId, onSessionSelect, onNewSession,
  uploadedDocs, uploadLoading, uploadError, onUpload,
}: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tab, setTab] = useState<'sessions' | 'docs'>('sessions');

  const datasetName = uploadedDocs[0]?.dataset ?? `brainos_user_${activeUserId}`;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand header */}
      <div className="px-5 py-4 text-white" style={{ background: 'linear-gradient(135deg, #003087 0%, #a3005a 100%)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center shadow-inner">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-bold text-white text-base tracking-tight">Indegene AI</p>
            <p className="text-white/70 text-[11px] font-medium">Patient Document Intelligence</p>
          </div>
        </div>
      </div>

      {/* User selector */}
      <div className="px-4 py-3 border-b border-gray-100 bg-brand-50">
        <p className="text-[10px] font-bold text-brand-700 uppercase tracking-widest mb-2">Active Patient / User</p>
        <UserDropdown
          users={users}
          activeUserId={activeUserId}
          onSwitchUser={onSwitchUser}
          onAddUser={onAddUser}
        />
        <div className="mt-2 flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-pink-500" />
            <span className="text-[11px] text-brand-600 font-medium">Isolated document space</span>
          </div>
          <span className="text-[10px] font-mono text-brand-300 truncate max-w-[120px]">{datasetName}</span>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="px-4 pt-3 pb-2 bg-white border-b border-gray-100">
        <div className="flex rounded-xl bg-gray-100 p-0.5">
          {(['sessions', 'docs'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                tab === t ? 'bg-brand-800 text-white shadow-sm' : 'text-gray-500 hover:text-brand-700'
              }`}
            >
              {t === 'sessions' ? (
                <><MessageSquare className="w-3.5 h-3.5" />Sessions</>
              ) : (
                <><Upload className="w-3.5 h-3.5" />Documents</>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto px-4 py-3 bg-white">
        {tab === 'sessions' ? (
          <div className="space-y-2">
            <button
              onClick={onNewSession}
              className="w-full flex items-center gap-2 p-2.5 rounded-xl border-2 border-dashed border-brand-200 text-brand-600 hover:border-brand-500 hover:bg-brand-50 transition-all text-sm font-bold"
            >
              <Plus className="w-4 h-4" />
              New Session
            </button>
            <div className="space-y-1 pt-1">
              {sessions.map((session) => {
                const active = session.id === activeSessionId;
                return (
                  <button
                    key={session.id}
                    onClick={() => onSessionSelect(session.id)}
                    className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left transition-all ${
                      active
                        ? 'text-white shadow-md'
                        : 'hover:bg-brand-50 text-gray-700 border border-transparent hover:border-brand-100'
                    }`}
                    style={active ? { background: 'linear-gradient(135deg, #003087 0%, #a3005a 100%)' } : undefined}
                  >
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      active ? 'bg-white/20 text-white' : 'bg-brand-100 text-brand-700'
                    }`}>
                      <MessageSquare className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${active ? 'text-white' : 'text-gray-800'}`}>
                        {session.name}
                      </p>
                      <p className={`text-[10px] font-mono ${active ? 'text-white/60' : 'text-gray-400'}`}>
                        {session.id}
                      </p>
                    </div>
                    {active && <div className="w-2 h-2 rounded-full bg-pink-300 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <DocumentUpload
            userId={activeUserId}
            onUpload={onUpload}
            uploadedDocs={uploadedDocs}
            loading={uploadLoading}
            error={uploadError}
          />
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 bg-brand-50 border-t border-brand-100">
        <div className="flex items-center gap-2 p-2 rounded-lg">
          <Layers className="w-4 h-4 text-pink-500" />
          <div>
            <p className="text-[11px] font-semibold text-brand-800">Indegene BrainOS v1.0</p>
            <p className="text-[10px] text-gray-400">© 2024 Indegene. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="md:hidden fixed top-4 left-4 z-30 w-10 h-10 text-white rounded-xl shadow-lg flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #003087 0%, #a3005a 100%)' }}
      >
        <Menu className="w-5 h-5" />
      </button>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 bg-black/40 z-40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
      )}

      <aside
        className={`md:hidden fixed inset-y-0 left-0 z-50 w-[300px] bg-white border-r border-gray-200 shadow-2xl transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 text-white/80 hover:text-white z-10">
          <X className="w-5 h-5" />
        </button>
        <SidebarContent />
      </aside>

      <aside className="hidden md:flex md:flex-col w-72 shrink-0 bg-white border-r border-gray-200 h-full shadow-md">
        <SidebarContent />
      </aside>
    </>
  );
}
