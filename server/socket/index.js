import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const onlineUsers = new Map();

export const initializeSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication error'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);

      if (!user) return next(new Error('User not found'));

      socket.userId = user._id.toString();
      socket.userName = user.name;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket) => {
    console.log(`User connected: ${socket.userName}`);

    onlineUsers.set(socket.userId, socket.id);

    await User.findByIdAndUpdate(socket.userId, { isOnline: true });

    io.emit('users:online', Array.from(onlineUsers.keys()));

    socket.on('join:project', (projectId) => {
      socket.join(`project:${projectId}`);
    });

    socket.on('leave:project', (projectId) => {
      socket.leave(`project:${projectId}`);
    });

    socket.on('join:user', (userId) => {
      socket.join(`user:${userId}`);
    });

    socket.on('typing:start', ({ projectId, user }) => {
      socket.to(`project:${projectId}`).emit('typing:start', { user, projectId });
    });

    socket.on('typing:stop', ({ projectId, user }) => {
      socket.to(`project:${projectId}`).emit('typing:stop', { user, projectId });
    });

    socket.on('message:send', (data) => {
      io.to(`user:${data.receiverId}`).emit('message:received', data);
    });

    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.userName}`);
      onlineUsers.delete(socket.userId);

      await User.findByIdAndUpdate(socket.userId, {
        isOnline: false,
        lastSeen: new Date(),
      });

      io.emit('users:online', Array.from(onlineUsers.keys()));
    });
  });

  return onlineUsers;
};

export { onlineUsers };
