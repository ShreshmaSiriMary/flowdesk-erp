"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginUser = loginUser;
exports.getCurrentUser = getCurrentUser;
exports.listAllUsers = listAllUsers;
exports.createUser = createUser;
const uuid_1 = require("uuid");
const db_1 = require("../config/db");
const password_1 = require("../utils/password");
const jwt_1 = require("../utils/jwt");
const errorHandler_1 = require("../middleware/errorHandler");
async function loginUser(email, pass) {
    const result = await (0, db_1.dbQuery)('SELECT * FROM users WHERE email = $1 AND status = $2', [email.toLowerCase(), 'ACTIVE']);
    if (result.rows.length === 0) {
        throw new errorHandler_1.AppError('Invalid email credentials or inactive account', 401);
    }
    const user = result.rows[0];
    const isMatch = await (0, password_1.comparePassword)(pass, user.password_hash);
    if (!isMatch) {
        throw new errorHandler_1.AppError('Invalid email or password credentials', 401);
    }
    const token = (0, jwt_1.generateToken)({
        userId: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
    });
    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
        },
    };
}
async function getCurrentUser(userId) {
    const result = await (0, db_1.dbQuery)('SELECT id, name, email, role, status, created_at FROM users WHERE id = $1', [userId]);
    if (result.rows.length === 0) {
        throw new errorHandler_1.AppError('User not found', 404);
    }
    return result.rows[0];
}
async function listAllUsers() {
    const result = await (0, db_1.dbQuery)('SELECT id, name, email, role, status, created_at FROM users ORDER BY created_at DESC');
    return result.rows;
}
async function createUser(data) {
    const existing = await (0, db_1.dbQuery)('SELECT id FROM users WHERE email = $1', [data.email.toLowerCase()]);
    if (existing.rows.length > 0) {
        throw new errorHandler_1.AppError('User with this email already exists', 409);
    }
    const id = (0, uuid_1.v4)();
    const passwordHash = await (0, password_1.hashPassword)(data.password);
    await (0, db_1.dbQuery)(`INSERT INTO users (id, name, email, password_hash, role, status)
     VALUES ($1, $2, $3, $4, $5, $6)`, [id, data.name, data.email.toLowerCase(), passwordHash, data.role, 'ACTIVE']);
    return {
        id,
        name: data.name,
        email: data.email,
        role: data.role,
        status: 'ACTIVE',
    };
}
