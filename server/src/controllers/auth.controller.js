import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { readData, writeData } from '../data/store.js'
import { AppError } from '../utils/AppError.js'
import { sendSuccess } from '../utils/response.js'

const publicUser = ({ passwordHash, ...user }) => user

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body
  const user = readData('users').find((u) => u.email === email)

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError(401, 'Invalid email or password')
  }

  const payload = { id: user.id, name: user.name, role: user.role, studentId: user.studentId }
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  })

  sendSuccess(res, { token, user: publicUser(user) }, { message: 'Login successful' })
}

// GET /api/auth/me
export function me(req, res) {
  const user = readData('users').find((u) => u.id === req.user.id)
  if (!user) throw new AppError(401, 'User no longer exists')
  sendSuccess(res, publicUser(user))
}

// PUT /api/auth/password
export async function changePassword(req, res) {
  const users = readData('users')
  const user = users.find((u) => u.id === req.user.id)
  if (!user) throw new AppError(401, 'User no longer exists')

  if (!(await bcrypt.compare(req.body.currentPassword, user.passwordHash))) {
    throw new AppError(400, 'Current password is incorrect')
  }
  user.passwordHash = await bcrypt.hash(req.body.newPassword, 10)
  writeData('users', users)
  sendSuccess(res, null, { message: 'Password changed successfully' })
}
