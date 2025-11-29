import { collection } from '../../core/db/mongo.js';
import { BadRequestError, UnauthorizedError } from '../../core/utils/errors.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ObjectId, Document } from 'mongodb';
import config from '../../core/config/default.js';

export interface UserDoc extends Document {
  _id: ObjectId;
  email: string;
  passwordHash: string;
  createdAt: Date;
}

function sign(user: UserDoc) {
  const payload = { sub: String(user._id), email: user.email };
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn: '7d' });
}

export async function registerUser(email: string, password: string) {
  const users = collection<UserDoc>('users');
  const exists = await users.findOne({ email });
  if (exists) throw new BadRequestError('Email already registered');
  const passwordHash = await bcrypt.hash(password, 10);
  const res = await users.insertOne({ email, passwordHash, createdAt: new Date() } as any);
  const user = { _id: res.insertedId, email, passwordHash, createdAt: new Date() } as UserDoc;
  const token = sign(user);
  return { token, user: { id: String(user._id), email: user.email } };
}

export async function loginUser(email: string, password: string) {
  const users = collection<UserDoc>('users');
  const user = await users.findOne({ email });
  if (!user) throw new UnauthorizedError('Invalid credentials');
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new UnauthorizedError('Invalid credentials');
  const token = sign(user);
  return { token, user: { id: String(user._id), email: user.email } };
}
