"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const db_1 = require("./config/db");
const seed_1 = require("./utils/seed");
const PORT = process.env.PORT || 5000;
async function startServer() {
    try {
        console.log('🚀 Initializing FlowDesk ERP Database Engine...');
        await (0, db_1.initDb)();
        // Automatically run seed database initialization
        await (0, seed_1.seedDatabase)();
        app_1.default.listen(PORT, () => {
            console.log(`==================================================`);
            console.log(`🌐 FlowDesk ERP Backend Server is Running!`);
            console.log(`📡 URL: http://localhost:${PORT}`);
            console.log(`🏥 Health Check: http://localhost:${PORT}/api/health`);
            console.log(`==================================================`);
        });
    }
    catch (error) {
        console.error('💥 Failed to start server:', error);
        process.exit(1);
    }
}
startServer();
