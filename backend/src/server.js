const mongoose = require('mongoose');
const { port } = require('./config/env');
const app = require('./app');
const connectDB = require('./config/db');
const { seedDefaultRoles } = require('./config/roles');

const start = async () => {
  const connected = await connectDB();
  if (connected) {
    await seedDefaultRoles().catch((err) => console.error('Failed to seed default roles:', err.message));
  }

  const server = app.listen(port, () => {
    console.log(`Backend server running on port ${port}`);
  });
  server.on('error', (err) => {
    console.error(err.code === 'EADDRINUSE' ? `Port ${port} is already in use` : `Server error: ${err.message}`);
    process.exit(1);
  });

  // Graceful shutdown: stop accepting connections, let in-flight requests finish, close DB pool.
  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down gracefully...`);
    server.close(async () => {
      await mongoose.connection.close().catch(() => {});
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

start().catch((err) => {
  console.error(`Failed to start server: ${err.message}`);
  process.exit(1);
});
