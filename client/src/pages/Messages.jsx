import { useState, useEffect, useRef } from 'react';
import { messageService, authService } from '../services';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Avatar from '../components/common/Avatar';
import { formatRelativeTime } from '../utils/helpers';
import toast from 'react-hot-toast';
import { HiOutlineSearch, HiOutlinePaperAirplane, HiOutlineArrowLeft, HiOutlinePencil } from 'react-icons/hi';

export default function Messages() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [contacts, setContacts] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showNewChat, setShowNewChat] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => { fetchContacts(); fetchAllUsers(); }, []);

  useEffect(() => {
    if (socket) {
      socket.on('message:received', (message) => {
        if (selectedContact && message.sender._id === selectedContact.user._id) {
          setMessages((prev) => [...prev, message]);
        }
        fetchContacts();
      });
      return () => { socket.off('message:received'); };
    }
  }, [socket, selectedContact]);

  useEffect(() => {
    if (selectedContact) fetchMessages(selectedContact.user._id);
  }, [selectedContact]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchContacts = async () => {
    try { const { data } = await messageService.getContacts(); setContacts(data.contacts); } catch (error) {}
  };

  const fetchAllUsers = async () => {
    try { const { data } = await authService.searchUsers(''); setAllUsers(data.users.filter((u) => u._id !== user._id)); } catch (error) {}
  };

  const fetchMessages = async (userId) => {
    try { const { data } = await messageService.getMessages(userId); setMessages(data.messages); } catch (error) { toast.error('Failed to load messages'); }
  };

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.trim().length < 2) { setSearchResults([]); return; }
    try { const { data } = await authService.searchUsers(query); setSearchResults(data.users.filter((u) => u._id !== user._id)); } catch (error) {}
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedContact) return;
    try {
      const { data } = await messageService.sendMessage({ receiverId: selectedContact.user._id, text: newMessage });
      setMessages((prev) => [...prev, data.message]);
      setNewMessage('');
      fetchContacts();
    } catch (error) { toast.error('Failed to send message'); }
  };

  const startChat = (u) => {
    const existing = contacts.find((c) => c.user._id === u._id);
    if (existing) { setSelectedContact(existing); }
    else { setSelectedContact({ user: u, lastMessage: null, unreadCount: 0 }); }
    setShowNewChat(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  const displayUsers = searchQuery.trim().length >= 2 ? searchResults : allUsers;

  return (
    <div className="animate-fade-in">
      <div className="card !p-0 h-[calc(100vh-8rem)] sm:h-[calc(100vh-10rem)] flex overflow-hidden">
        {/* Contacts Sidebar */}
        <div className={`${selectedContact ? 'hidden md:flex' : 'flex'} w-full md:w-72 lg:w-80 border-r border-gray-200 dark:border-dark-border flex-col`}>
          <div className="p-3 border-b border-gray-200 dark:border-dark-border">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">Messages</h2>
              <button onClick={() => { setShowNewChat(!showNewChat); setSearchQuery(''); setSearchResults([]); }} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-bg text-primary-600" title="New message">
                <HiOutlinePencil className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
            {showNewChat && (
              <div className="relative">
                <HiOutlineSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="Search people to message..." value={searchQuery} onChange={handleSearch} className="input-field pl-8 py-2 text-sm" autoFocus />
              </div>
            )}
            {showNewChat && displayUsers.length > 0 && (
              <div className="mt-2 bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-lg max-h-48 overflow-y-auto">
                {displayUsers.map((u) => (
                  <button key={u._id} onClick={() => startChat(u)} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 dark:hover:bg-dark-bg">
                    <Avatar src={u.avatar} name={u.name} size="sm" online={u.isOnline} />
                    <div className="text-left">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{u.name}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex-1 overflow-y-auto">
            {contacts.length === 0 ? (
              <p className="p-3 text-center text-xs sm:text-sm text-gray-500">No conversations yet. Click the pencil icon to start chatting.</p>
            ) : (
              contacts.map((contact) => (
                <button key={contact.user._id} onClick={() => setSelectedContact(contact)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors ${selectedContact?.user._id === contact.user._id ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}>
                  <Avatar src={contact.user.avatar} name={contact.user.name} size="md" online={contact.user.isOnline} />
                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{contact.user.name}</p>
                    <p className="text-xs text-gray-400 truncate">{contact.lastMessage?.text || 'Start a conversation'}</p>
                  </div>
                  {contact.unreadCount > 0 && (
                    <span className="w-5 h-5 bg-primary-600 text-white text-[10px] rounded-full flex items-center justify-center flex-shrink-0">{contact.unreadCount}</span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`${selectedContact ? 'flex' : 'hidden md:flex'} flex-col flex-1`}>
          {selectedContact ? (
            <>
              <div className="px-3 py-2.5 border-b border-gray-200 dark:border-dark-border flex items-center gap-2.5">
                <button onClick={() => setSelectedContact(null)} className="md:hidden p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-bg">
                  <HiOutlineArrowLeft className="w-5 h-5" />
                </button>
                <Avatar src={selectedContact.user.avatar} name={selectedContact.user.name} size="md" online={selectedContact.user.isOnline} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{selectedContact.user.name}</p>
                  <p className="text-[10px] sm:text-xs text-gray-400">{selectedContact.user.isOnline ? 'Online' : 'Offline'}</p>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5 scrollbar-thin">
                {messages.map((msg) => {
                  const isOwn = msg.sender._id === user._id;
                  return (
                    <div key={msg._id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] sm:max-w-[70%] px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl ${isOwn ? 'bg-primary-600 text-white rounded-br-md' : 'bg-gray-100 dark:bg-dark-bg text-gray-900 dark:text-white rounded-bl-md'}`}>
                        <p className="text-sm">{msg.text}</p>
                        <p className={`text-[10px] mt-1 ${isOwn ? 'text-primary-200' : 'text-gray-400'}`}>{formatRelativeTime(msg.createdAt)}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
              <form onSubmit={handleSend} className="px-3 py-2.5 border-t border-gray-200 dark:border-dark-border flex gap-2">
                <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} className="input-field flex-1 py-2 text-sm" placeholder="Type a message..." />
                <button type="submit" className="btn-primary px-3 sm:px-4">
                  <HiOutlinePaperAirplane className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400 p-4">
              <div className="text-center">
                <HiOutlinePaperAirplane className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 opacity-50 rotate-90" />
                <p className="font-medium text-sm sm:text-base">Select a conversation</p>
                <p className="text-xs sm:text-sm">Choose from existing chats or click pencil to start a new one</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
