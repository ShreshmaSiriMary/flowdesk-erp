"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const customerRoutes_1 = __importDefault(require("./routes/customerRoutes"));
const productRoutes_1 = __importDefault(require("./routes/productRoutes"));
const inventoryRoutes_1 = __importDefault(require("./routes/inventoryRoutes"));
const challanRoutes_1 = __importDefault(require("./routes/challanRoutes"));
const followupRoutes_1 = __importDefault(require("./routes/followupRoutes"));
const dashboardRoutes_1 = __importDefault(require("./routes/dashboardRoutes"));
const errorHandler_1 = require("./middleware/errorHandler");
dotenv_1.default.config();
const app = (0, express_1.default)();
// CORS Configuration
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:3000';
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, curl, postman) or matching allowedOrigin
        if (!origin || origin === allowedOrigin || allowedOrigin === '*') {
            callback(null, true);
        }
        else {
            callback(null, true); // Allow dev access dynamically
        }
    },
    credentials: true,
}));
app.use(express_1.default.json());
// API Health Check
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'online',
        system: 'FlowDesk ERP Operations API',
        timestamp: new Date().toISOString(),
    });
});
// API Routes
app.use('/api/auth', authRoutes_1.default);
app.use('/api/customers', customerRoutes_1.default);
app.use('/api/products', productRoutes_1.default);
app.use('/api/inventory', inventoryRoutes_1.default);
app.use('/api/challans', challanRoutes_1.default);
app.use('/api/followups', followupRoutes_1.default);
app.use('/api/dashboard', dashboardRoutes_1.default);
// 404 Route Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    });
});
// Centralized Error Handling Middleware
app.use(errorHandler_1.errorHandler);
exports.default = app;
