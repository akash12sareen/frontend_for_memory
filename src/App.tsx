import { useState, useCallback } from 'react';
import { nanoid } from './utils/nanoid';
import type { Session, Message, UploadResult, Toast, ProgressStep } from './types';
import { uploadDocument, ragQueryStream } from './api';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { ToastContainer } from './components/Toast';

const DEFAULT_USER = 'new-user';
const DEFAULT_SESSION_ID = 'session-1';

function makeSession(id: string): Session {
  return {
    id,
    name: id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    createdAt: new Date().toISOString(),
  };
}

const msgKey = (userId: string, sessionId: string) => `${userId}::${sessionId}`;

export default function App() {
  const [users, setUsers] = useState<string[]>([DEFAULT_USER]);
  const [activeUserId, setActiveUserId] = useState(DEFAULT_USER);

  const [sessionsByUser, setSessionsByUser] = useState<Record<string, Session[]>>({
    [DEFAULT_USER]: [makeSession(DEFAULT_SESSION_ID)],
  });
  const [activeSessionByUser, setActiveSessionByUser] = useState<Record<string, string>>({
    [DEFAULT_USER]: DEFAULT_SESSION_ID,
  });

  const [uploadedDocuments, setUploadedDocuments] = useState<Record<string, UploadResult[]>>({});
  const [messagesBySession, setMessagesBySession] = useState<Record<string, Message[]>>({});

  const [uploadLoading, setUploadLoading] = useState(false);
  const [queryLoading, setQueryLoading] = useState(false);

  // Live streaming progress steps (shown while queryLoading)
  const [streamProgress, setStreamProgress] = useState<ProgressStep[]>([]);

  const [uploadError, setUploadError] = useState<string | null>(null);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const addToast = useCallback((t: Omit<Toast, 'id'>) =>
    setToasts((prev) => [...prev, { ...t, id: nanoid() }]), []);
  const dismissToast = useCallback((id: string) =>
    setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const handleSwitchUser = (userId: string) => {
    setActiveUserId(userId);
    setUploadError(null);
    if (!sessionsByUser[userId]?.length) {
      setSessionsByUser((prev) => ({ ...prev, [userId]: [makeSession(DEFAULT_SESSION_ID)] }));
      setActiveSessionByUser((prev) => ({ ...prev, [userId]: DEFAULT_SESSION_ID }));
    }
  };

  const handleAddUser = (userId: string) => {
    if (users.includes(userId)) { handleSwitchUser(userId); return; }
    setUsers((prev) => [...prev, userId]);
    setSessionsByUser((prev) => ({ ...prev, [userId]: [makeSession(DEFAULT_SESSION_ID)] }));
    setActiveSessionByUser((prev) => ({ ...prev, [userId]: DEFAULT_SESSION_ID }));
    setActiveUserId(userId);
    setUploadError(null);
    addToast({ type: 'info', title: `Switched to "${userId}"`, message: 'A new session has been created.' });
  };

  const handleNewSession = () => {
    const existing = sessionsByUser[activeUserId] ?? [];
    const id = `session-${existing.length + 1}`;
    setSessionsByUser((prev) => ({ ...prev, [activeUserId]: [...existing, makeSession(id)] }));
    setActiveSessionByUser((prev) => ({ ...prev, [activeUserId]: id }));
  };

  const handleSessionSelect = (sessionId: string) => {
    setActiveSessionByUser((prev) => ({ ...prev, [activeUserId]: sessionId }));
  };

  const handleUpload = useCallback(async (file: File, refFile?: File | null) => {
    setUploadLoading(true);
    setUploadError(null);
    try {
      const result = await uploadDocument({ userId: activeUserId, file, referenceFile: refFile });
      setUploadedDocuments((prev) => ({
        ...prev,
        [activeUserId]: [result, ...(prev[activeUserId] ?? [])],
      }));
      addToast({ type: 'success', title: 'Document indexed!', message: `${result.filename} → ${result.dataset}` });
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? 'Upload failed';
      setUploadError(msg);
      addToast({ type: 'error', title: 'Upload failed', message: msg });
    } finally {
      setUploadLoading(false);
    }
  }, [activeUserId, addToast]);

  const handleSend = useCallback(async (question: string) => {
    const activeSessionId = activeSessionByUser[activeUserId] ?? DEFAULT_SESSION_ID;
    const key = msgKey(activeUserId, activeSessionId);

    // Add user message immediately
    const userMsg: Message = {
      id: nanoid(), role: 'user', content: question,
      createdAt: new Date().toISOString(),
    };
    setMessagesBySession((prev) => ({ ...prev, [key]: [...(prev[key] ?? []), userMsg] }));

    setQueryLoading(true);
    setStreamProgress([]);

    await ragQueryStream(
      { userId: activeUserId, question, sessionId: activeSessionId },
      {
        onProgress: (step) => {
          setStreamProgress((prev) => {
            // Keep all steps; replace the last entry for the same step+label combo
            // so duplicate step numbers update in-place rather than appending forever
            const idx = prev.findLastIndex((s) => s.step === step.step && s.label === step.label);
            if (idx !== -1) {
              const next = [...prev];
              next[idx] = step;
              return next;
            }
            return [...prev, step];
          });
        },
        onDone: (result) => {
          const assistantMsg: Message = {
            id: nanoid(), role: 'assistant', content: result.answer,
            createdAt: new Date().toISOString(),
            metadata: {
              dataset: result.dataset,
              effectiveQuestion: result.effective_question ?? undefined,
              originalQuestion: question,
              retrieval: result.retrieval,
            },
          };
          setMessagesBySession((prev) => ({ ...prev, [key]: [...(prev[key] ?? []), assistantMsg] }));
          setQueryLoading(false);
          setStreamProgress([]);
        },
        onError: (message) => {
          const errMsg: Message = {
            id: nanoid(), role: 'assistant',
            content: `**Error:** ${message}`,
            createdAt: new Date().toISOString(),
          };
          setMessagesBySession((prev) => ({ ...prev, [key]: [...(prev[key] ?? []), errMsg] }));
          addToast({ type: 'error', title: 'Query failed', message });
          setQueryLoading(false);
          setStreamProgress([]);
        },
      },
    );
  }, [activeUserId, activeSessionByUser, addToast]);

  const activeSessionId = activeSessionByUser[activeUserId] ?? DEFAULT_SESSION_ID;
  const activeSessions = sessionsByUser[activeUserId] ?? [];
  const activeSession = activeSessions.find((s) => s.id === activeSessionId);
  const userDocs = uploadedDocuments[activeUserId] ?? [];
  const latestDataset = userDocs[0]?.dataset;
  const activeMessages = messagesBySession[msgKey(activeUserId, activeSessionId)] ?? [];

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <Sidebar
        users={users}
        activeUserId={activeUserId}
        onSwitchUser={handleSwitchUser}
        onAddUser={handleAddUser}
        sessions={activeSessions}
        activeSessionId={activeSessionId}
        onSessionSelect={handleSessionSelect}
        onNewSession={handleNewSession}
        uploadedDocs={userDocs}
        uploadLoading={uploadLoading}
        uploadError={uploadError}
        onUpload={handleUpload}
      />

      <main className="flex-1 overflow-hidden">
        <ChatWindow
          messages={activeMessages}
          loading={queryLoading}
          streamProgress={streamProgress}
          onSend={handleSend}
          sessionName={activeSession?.name ?? activeSessionId}
          userId={activeUserId}
          datasetName={latestDataset}
          hasDocuments={userDocs.length > 0}
        />
      </main>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
