import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, Search, CheckCheck, MessageSquare } from 'lucide-react';
import api, { formatRelativeTime } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/common/Avatar';

const MessagesPage = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [conversations, setConversations] = useState([]);
  const [activePeerId, setActivePeerId] = useState(searchParams.get('peer') || '');
  const [activePeer, setActivePeer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  const loadConversations = async () => {
    try {
      const { data } = await api.get('/messages/conversations');
      setConversations(data.conversations || []);
      if (!activePeerId && data.conversations?.length > 0) {
        setActivePeerId(data.conversations[0].peer._id);
      }
    } catch {
      // ignore
    }
  };

  const loadThread = async (peerId) => {
    if (!peerId) return;
    try {
      const { data } = await api.get(`/messages/${peerId}`);
      setActivePeer(data.peer);
      setMessages(data.messages || []);
      setConversations((prev) =>
        prev.map((c) => (String(c.peer._id) === String(peerId) ? { ...c, unreadCount: 0 } : c))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot load conversation');
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (activePeerId) loadThread(activePeerId);
  }, [activePeerId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!socket) return;
    const onNewMessage = (msg) => {
      const senderId = String(msg.sender?._id || msg.sender);
      const receiverId = String(msg.receiver?._id || msg.receiver);
      if (senderId === String(activePeerId) || receiverId === String(activePeerId)) {
        setMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]));
      }
      loadConversations();
    };
    socket.on('message:new', onNewMessage);
    return () => socket.off('message:new', onNewMessage);
  }, [socket, activePeerId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !activePeerId) return;
    setSending(true);
    try {
      const { data } = await api.post('/messages', {
        receiverId: activePeerId,
        content: draft.trim(),
      });
      setMessages((prev) => (prev.some((m) => m._id === data.message._id) ? prev : [...prev, data.message]));
      setDraft('');
      loadConversations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send message');
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter((c) =>
    (c.peer?.fullName || '').toLowerCase().includes(searchText.trim().toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-navy dark:text-white">Messages</h1>
        <p className="text-sm text-slatetext">
          Real-time chat restricted to users with an active application or assigned task relationship.
        </p>
      </div>

      <div className="card grid h-[620px] overflow-hidden md:grid-cols-12">
        {/* Conversation List */}
        <div className="border-r border-slate-100 md:col-span-4 flex flex-col dark:border-slate-800">
          <div className="p-3 border-b border-slate-100 dark:border-slate-800">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="input-field pl-9 py-2"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {filteredConversations.length === 0 ? (
              <p className="p-6 text-center text-xs text-slatetext">
                No conversations yet. Apply to a task or message an applicant to start chatting.
              </p>
            ) : (
              filteredConversations.map((c) => {
                const selected = String(c.peer._id) === String(activePeerId);
                return (
                  <button
                    key={c.conversationId}
                    onClick={() => setActivePeerId(c.peer._id)}
                    className={`w-full p-3.5 text-left flex items-center gap-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70 ${
                      selected ? 'bg-primary/5 border-l-4 border-primary' : ''
                    }`}
                  >
                    <Avatar src={c.peer.avatarUrl} name={c.peer.fullName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-navy dark:text-white">{c.peer.fullName}</p>
                        {c.unreadCount > 0 && (
                          <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {c.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-slatetext">
                        {c.lastMessage?.content || c.relatedTask?.title || 'Start a conversation'}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="md:col-span-8 flex flex-col bg-slate-50/40 dark:bg-slate-950/30">
          {activePeer ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-3">
                  <Avatar src={activePeer.avatarUrl} name={activePeer.fullName} size="sm" />
                  <div>
                    <p className="text-sm font-bold text-navy dark:text-white">{activePeer.fullName}</p>
                    <p className="text-xs text-slatetext">{activePeer.location}</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {messages.map((m) => {
                  const mine = String(m.sender?._id || m.sender) === String(user._id);
                  return (
                    <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                          mine
                            ? 'bg-primary text-white rounded-br-sm'
                            : 'bg-white text-navy border border-slate-200 rounded-bl-sm dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700'
                        }`}
                      >
                        <p>{m.content}</p>
                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                            mine ? 'text-indigo-200' : 'text-slate-400'
                          }`}
                        >
                          <span>{formatRelativeTime(m.createdAt)}</span>
                          {mine && <CheckCheck className={`h-3 w-3 ${m.readByReceiver ? 'text-emerald-300' : ''}`} />}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t border-slate-100 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Type your message..."
                  className="input-field flex-1"
                />
                <button type="submit" disabled={sending || !draft.trim()} className="btn-primary px-4">
                  <Send className="h-4 w-4" /> Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-slatetext">
              <MessageSquare className="h-10 w-10 text-slate-300 mb-3" />
              <p className="text-sm font-semibold">Select a conversation to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;
