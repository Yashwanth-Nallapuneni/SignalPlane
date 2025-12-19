import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import '../styles/ChatRoom.css';

/**
 * Chat Room Page Component
 * Displays chat interface with messages and typing indicators
 */
const ChatRoom = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, isConnected } = useSocket();

  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  /**
   * Scroll to bottom of messages
   */
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  /**
   * Fetch room details
   */
  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/rooms/${roomId}`);
        if (response.data.success) {
          setRoom(response.data.data.room);
        }
      } catch (error) {
        console.error('Fetch room error:', error);
        setError('Failed to load room');
      }
    };

    fetchRoom();
  }, [roomId, API_URL]);

  /**
   * Set up socket event listeners
   */
  useEffect(() => {
    if (!socket || !isConnected) return;

    // Join room when socket is connected
    socket.emit('join_room', { roomId });

    // Listen for room joined confirmation
    socket.on('room_joined', (data) => {
      console.log('Joined room:', data);
    });

    // Listen for new messages
    socket.on('new_message', (data) => {
      setMessages((prev) => [...prev, data.message]);
      scrollToBottom();
    });

    // Listen for initial room messages
    socket.on('room_messages', (data) => {
      if (data.roomId === roomId) {
        setMessages(data.messages);
        setLoading(false);
        scrollToBottom();
      }
    });

    // Listen for typing indicators
    socket.on('user_typing', (data) => {
      if (data.roomId === roomId && data.userId !== user?.id) {
        setTypingUsers((prev) => {
          const newSet = new Set(prev);
          if (data.isTyping) {
            newSet.add(data.username);
          } else {
            newSet.delete(data.username);
          }
          return newSet;
        });
      }
    });

    // Listen for user joined/left events
    socket.on('user_joined', (data) => {
      if (data.roomId === roomId) {
        // Could show a notification here
        console.log(`${data.username} joined the room`);
      }
    });

    socket.on('user_left', (data) => {
      if (data.roomId === roomId) {
        // Remove from typing users if they were typing
        setTypingUsers((prev) => {
          const newSet = new Set(prev);
          newSet.delete(data.username);
          return newSet;
        });
      }
    });

    // Listen for errors
    socket.on('error', (data) => {
      setError(data.message || 'An error occurred');
    });

    // Cleanup: leave room on unmount
    return () => {
      if (socket && isConnected) {
        socket.emit('leave_room', { roomId });
        socket.off('room_joined');
        socket.off('new_message');
        socket.off('room_messages');
        socket.off('user_typing');
        socket.off('user_joined');
        socket.off('user_left');
        socket.off('error');
      }
    };
  }, [socket, isConnected, roomId, user?.id]);

  /**
   * Handle sending a message
   */
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending || !socket) return;

    setSending(true);
    setError('');

    // Stop typing indicator
    if (isTypingRef.current) {
      socket.emit('typing', { roomId, isTyping: false });
      isTypingRef.current = false;
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }

    socket.emit('send_message', {
      roomId,
      text: newMessage
    });

    setNewMessage('');
    setSending(false);
  };

  /**
   * Handle typing indicator
   */
  const handleTyping = () => {
    if (!socket || !isConnected) return;

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Emit typing start if not already typing
    if (!isTypingRef.current) {
      socket.emit('typing', { roomId, isTyping: true });
      isTypingRef.current = true;
    }

    // Set timeout to stop typing indicator after 3 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      if (isTypingRef.current) {
        socket.emit('typing', { roomId, isTyping: false });
        isTypingRef.current = false;
      }
    }, 3000);
  };

  // Auto-scroll when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="chat-room-container">
      <header className="chat-room-header">
        <div className="container">
          <div className="header-content">
            <button
              className="btn btn-secondary"
              onClick={() => navigate('/rooms')}
              style={{ marginRight: '15px' }}
            >
              ← Back to Rooms
            </button>
            <div>
              <h1>{room?.name || 'Chat Room'}</h1>
              <span className="connection-status">
                {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="chat-main container">
        {error && <div className="error-message">{error}</div>}

        <div className="messages-container">
          {messages.length === 0 ? (
            <div className="no-messages">
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message._id}
                className={`message ${
                  message.sender?._id === user?.id || message.sender === user?.id
                    ? 'message-own'
                    : 'message-other'
                }`}
              >
                <div className="message-header">
                  <span className="message-sender">
                    {message.sender?.username || 'Unknown'}
                  </span>
                  <span className="message-time">
                    {new Date(message.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                <div className="message-text">{message.text}</div>
              </div>
            ))
          )}

          {/* Typing indicator */}
          {typingUsers.size > 0 && (
            <div className="typing-indicator">
              <span>
                {Array.from(typingUsers).join(', ')}
                {typingUsers.size === 1 ? ' is' : ' are'} typing...
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form className="message-form" onSubmit={handleSendMessage}>
          <input
            type="text"
            className="input message-input"
            value={newMessage}
            onChange={(e) => {
              setNewMessage(e.target.value);
              handleTyping();
            }}
            placeholder="Type a message..."
            maxLength={5000}
            disabled={!isConnected || sending}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!newMessage.trim() || !isConnected || sending}
          >
            Send
          </button>
        </form>
      </main>
    </div>
  );
};

export default ChatRoom;


