import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import '../styles/RoomList.css';

/**
 * Room List Page Component
 * Displays all available rooms and allows creating/joining rooms
 */
const RoomList = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [roomDescription, setRoomDescription] = useState('');
  const [expirationMinutes, setExpirationMinutes] = useState(null);
  const [isSecret, setIsSecret] = useState(false);
  const [secretCode, setSecretCode] = useState('');
  const [creating, setCreating] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  useEffect(() => {
    fetchRooms();
  }, []);

  /**
   * Fetch all rooms from API
   */
  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/rooms`);
      if (response.data.success) {
        setRooms(response.data.data.rooms);
      }
    } catch (error) {
      console.error('Fetch rooms error:', error);
      setError('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Create a new room
   */
  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setError('');
    setCreating(true);

    try {
      const response = await axios.post(`${API_URL}/api/rooms`, {
        name: roomName,
        description: roomDescription,
        expirationMinutes: expirationMinutes || null,
        isSecret: isSecret,
        secretCode: isSecret ? secretCode : null
      });

      if (response.data.success) {
        const newRoom = response.data.data.room;
        setRooms([newRoom, ...rooms]);
        setRoomName('');
        setRoomDescription('');
        setExpirationMinutes(null);
        setIsSecret(false);
        setSecretCode('');
        setShowCreateForm(false);
        // Navigate to the new room
        navigate(`/rooms/${newRoom._id}`);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create room');
    } finally {
      setCreating(false);
    }
  };

  /**
   * Join a room
   */
  const handleJoinRoom = async (roomId, isSecret = false) => {
    try {
      let secretCode = null;
      if (isSecret) {
        secretCode = prompt('Enter secret code to join this room:');
        if (!secretCode) {
          return; // User cancelled
        }
      }
      
      await axios.post(`${API_URL}/api/rooms/${roomId}/join`, {
        secretCode: secretCode
      });
      navigate(`/rooms/${roomId}`);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to join room');
    }
  };

  /**
   * Check if user is a member of a room
   */
  const isMember = (room) => {
    return room.members?.some(member => member._id === user?.id || member === user?.id);
  };

  return (
    <div className="room-list-container">
      <header className="room-list-header">
        <div className="container">
          <div className="header-content">
            <h1>DLT Chat</h1>
            <div className="user-info">
              <span>Welcome, {user?.username}</span>
              <button className="btn btn-secondary" onClick={logout}>
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container" style={{ marginTop: '40px' }}>
        <div className="room-list-header-actions">
          <h2>Chat Rooms</h2>
          <button
            className="btn btn-primary"
            onClick={() => setShowCreateForm(!showCreateForm)}
          >
            {showCreateForm ? 'Cancel' : '+ Create Room'}
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {showCreateForm && (
          <div className="card" style={{ marginBottom: '30px' }}>
            <h3>Create New Room</h3>
            <form onSubmit={handleCreateRoom}>
              <div className="form-group">
                <label htmlFor="roomName">Room Name</label>
                <input
                  type="text"
                  id="roomName"
                  className="input"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  required
                  placeholder="Enter room name"
                  minLength={3}
                  maxLength={50}
                />
              </div>
              <div className="form-group">
                <label htmlFor="roomDescription">Description (optional)</label>
                <textarea
                  id="roomDescription"
                  className="input"
                  value={roomDescription}
                  onChange={(e) => setRoomDescription(e.target.value)}
                  placeholder="Enter room description"
                  maxLength={200}
                  rows={3}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="expirationMinutes">Expiration Time (optional)</label>
                <select
                  id="expirationMinutes"
                  className="input"
                  value={expirationMinutes || ''}
                  onChange={(e) => setExpirationMinutes(e.target.value ? parseInt(e.target.value) : null)}
                >
                  <option value="">No expiration</option>
                  <option value="5">5 minutes</option>
                  <option value="10">10 minutes</option>
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">60 minutes</option>
                </select>
                <small>Room will expire and be deleted after the selected time</small>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input
                    type="checkbox"
                    checked={isSecret}
                    onChange={(e) => setIsSecret(e.target.checked)}
                  />
                  Make this a secret room (requires code to join)
                </label>
              </div>

              {isSecret && (
                <div className="form-group">
                  <label htmlFor="secretCode">Secret Code</label>
                  <input
                    type="text"
                    id="secretCode"
                    className="input"
                    value={secretCode}
                    onChange={(e) => setSecretCode(e.target.value)}
                    placeholder="Enter secret code (3-20 characters)"
                    minLength={3}
                    maxLength={20}
                    required={isSecret}
                  />
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={creating || (isSecret && !secretCode)}
              >
                {creating ? 'Creating...' : 'Create Room'}
              </button>
            </form>
          </div>
        )}

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
          </div>
        ) : rooms.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p>No rooms available. Create one to get started!</p>
          </div>
        ) : (
          <div className="rooms-grid">
            {rooms.map((room) => (
              <div key={room._id} className="room-card card">
                <div className="room-card-header">
                  <h3>{room.name}</h3>
                  {isMember(room) && (
                    <span className="member-badge">Member</span>
                  )}
                </div>
                {room.description && (
                  <p className="room-description">{room.description}</p>
                )}
                <div className="room-card-info">
                  <span>Created by: {room.createdBy?.username || 'Unknown'}</span>
                  <span>{room.members?.length || 0} member(s)</span>
                </div>
                {room.isExpired ? (
                  <div style={{ color: 'var(--error)', marginTop: '15px', textAlign: 'center' }}>
                    ⏰ Room Expired
                  </div>
                ) : room.expiresAt ? (
                  <div style={{ fontSize: '12px', color: 'var(--warning)', marginTop: '10px' }}>
                    ⏱️ Expires: {new Date(room.expiresAt).toLocaleTimeString()}
                  </div>
                ) : null}
                {room.isSecret && !isMember(room) && (
                  <div style={{ fontSize: '12px', color: 'var(--accent-color)', marginTop: '5px' }}>
                    🔒 Secret Room
                  </div>
                )}
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    if (isMember(room)) {
                      navigate(`/rooms/${room._id}`);
                    } else {
                      handleJoinRoom(room._id, room.isSecret);
                    }
                  }}
                  style={{ width: '100%', marginTop: '15px' }}
                  disabled={room.isExpired}
                >
                  {isMember(room) ? 'Enter Room' : room.isSecret ? 'Join Secret Room' : 'Join Room'}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default RoomList;


