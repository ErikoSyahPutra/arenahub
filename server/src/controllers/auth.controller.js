const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');
const { successResponse, errorResponse } = require('../utils/response');

const publicUserSelect = { id: true, name: true, email: true, role: true, createdAt: true, updatedAt: true };

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return errorResponse(res, 'Name, email, and password are required.', 400);
    if (password.length < 6) return errorResponse(res, 'Password must be at least 6 characters.', 400);

    const selectedRole = ['USER', 'TENANT_OWNER'].includes(role) ? role : 'USER';
    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (existing) return errorResponse(res, 'Email already registered.', 409);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: await bcrypt.hash(password, 12),
        role: selectedRole,
      },
      select: publicUserSelect,
    });

    return successResponse(res, user, 'Account created successfully.', 201);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return errorResponse(res, 'Email and password are required.', 400);

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (!user) return errorResponse(res, 'Invalid email or password.', 401);

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return errorResponse(res, 'Invalid email or password.', 401);

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return successResponse(res, {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    }, 'Login successful.');
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: publicUserSelect });
    if (!user) return errorResponse(res, 'User not found.', 404);
    return successResponse(res, user, 'Profile retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe };
