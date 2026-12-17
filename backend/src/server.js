const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');
const { port, clientUrl } = require('./config/env');
const initSocket = require('./socket/socketHandler');
const { ensureAdminAccount } = require('./utils/bootstrapAdmin');

const startServer = async () => {
  try {
    await connectDB();
    await ensureAdminAccount();

    const server = http.createServer(app);
    const io = new Server(server, {
      cors: {
        origin: clientUrl.split(',').map((u) => u.trim()),
        credentials: true,
      },
    });

    initSocket(io);

    server.listen(port, () => {
      console.log(`Skill2Earn backend running on http://localhost:${port}`);
    });
  } catch (err) {
    console.error('Failed to start Skill2Earn server:', err.message);
    process.exit(1);
  }
};

startServer();
