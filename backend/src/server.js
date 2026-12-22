const env = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

async function startServer() {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`Backend server running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start backend server:', error.message);
    process.exit(1);
  }
}

startServer();
