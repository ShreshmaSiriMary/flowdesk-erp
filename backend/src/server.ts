import app from './app';
import { initDb } from './config/db';
import { seedDatabase } from './utils/seed';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    console.log('🚀 Initializing FlowDesk ERP Database Engine...');
    await initDb();
    
    // Automatically run seed database initialization
    await seedDatabase();

    app.listen(PORT, () => {
      console.log(`==================================================`);
      console.log(`🌐 FlowDesk ERP Backend Server is Running!`);
      console.log(`📡 URL: http://localhost:${PORT}`);
      console.log(`🏥 Health Check: http://localhost:${PORT}/api/health`);
      console.log(`==================================================`);
    });
  } catch (error) {
    console.error('💥 Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
