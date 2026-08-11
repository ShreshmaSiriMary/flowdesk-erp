import { v4 as uuidv4 } from 'uuid';
import { dbQuery } from '../config/db';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { AppError } from '../middleware/errorHandler';
import { User, UserRole } from '../types';

export async function loginUser(email: string, pass: string) {
  const result = await dbQuery('SELECT * FROM users WHERE email = $1 AND status = $2', [email.toLowerCase(), 'ACTIVE']);
  
  if (result.rows.length === 0) {
    throw new AppError('Invalid email credentials or inactive account', 401);
  }

  const user: User = result.rows[0];
  const isMatch = await comparePassword(pass, user.password_hash);

  if (!isMatch) {
    throw new AppError('Invalid email or password credentials', 401);
  }

  const token = generateToken({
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

export async function getCurrentUser(userId: string) {
  const result = await dbQuery('SELECT id, name, email, role, status, created_at FROM users WHERE id = $1', [userId]);
  if (result.rows.length === 0) {
    throw new AppError('User not found', 404);
  }
  return result.rows[0];
}

export async function listAllUsers() {
  const result = await dbQuery('SELECT id, name, email, role, status, created_at FROM users ORDER BY created_at DESC');
  return result.rows;
}

export async function createUser(data: { name: string; email: string; password: string; role: UserRole }) {
  const existing = await dbQuery('SELECT id FROM users WHERE email = $1', [data.email.toLowerCase()]);
  if (existing.rows.length > 0) {
    throw new AppError('User with this email already exists', 409);
  }

  const id = uuidv4();
  const passwordHash = await hashPassword(data.password);

  await dbQuery(
    `INSERT INTO users (id, name, email, password_hash, role, status)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [id, data.name, data.email.toLowerCase(), passwordHash, data.role, 'ACTIVE']
  );

  return {
    id,
    name: data.name,
    email: data.email,
    role: data.role,
    status: 'ACTIVE',
  };
}
