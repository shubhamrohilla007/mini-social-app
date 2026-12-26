const { port } = require('./config/env'); // loads .env and validates required variables first
const connectDB = require('./config/db');
const app = require('./app');

let server;

connectDB()
  .then(() => {
    server = app.listen(port, () => console.log(`Server is running on port ${port}`));
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });

// A promise rejected outside any request: log it and shut down cleanly so the host restarts us.
process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err);
  if (server) server.close(() => process.exit(1));
  else process.exit(1);
});

// Render sends SIGTERM on redeploy: finish in-flight requests before exiting.
process.on('SIGTERM', () => {
  if (server) server.close(() => process.exit(0));
});
