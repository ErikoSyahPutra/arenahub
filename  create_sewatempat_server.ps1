# ==============================================================
#  SewaTempat -- Full Project File Generator
#  Usage:
#    powershell -ExecutionPolicy Bypass -File create_sewatempat_files.ps1
# ==============================================================

$ErrorActionPreference = "Stop"
$root = "E:\ZedProject\SewaTempat\server"

function New-Dir([string]$path) {
    New-Item -ItemType Directory -Force -Path $path | Out-Null
}

function Write-File {
    param([string]$Path, [string]$Content)
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText($Path, $Content, $utf8NoBom)
    Write-Host "  [OK]  $Path" -ForegroundColor Green
}

Write-Host ""
Write-Host "=================================================" -ForegroundColor Yellow
Write-Host "   SewaTempat  -  Project File Generator" -ForegroundColor Yellow
Write-Host "=================================================" -ForegroundColor Yellow
Write-Host ""
Write-Host "[1/2] Creating directory structure..." -ForegroundColor Cyan

New-Dir "E:\ZedProject\SewaTempat"
New-Dir $root
New-Dir "$root\prisma"
New-Dir "$root\src"
New-Dir "$root\src\utils"
New-Dir "$root\src\middlewares"
New-Dir "$root\src\controllers"
New-Dir "$root\src\routes"

Write-Host "      Done - all directories are ready." -ForegroundColor Green
Write-Host ""
Write-Host "[2/2] Writing 21 files..." -ForegroundColor Cyan
Write-Host ""

# ==============================================================
# FILE 1  -  server/prisma/schema.prisma
# ==============================================================
$content = @'
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  MEGA_ADMIN
  TENANT_OWNER
  USER
}

enum TenantStatus {
  PENDING
  APPROVED
  REJECTED
}

enum FieldType {
  FUTSAL
  BADMINTON
  BILLIARD
  BASKETBALL
  VOLLEYBALL
}

enum FieldStatus {
  ACTIVE
  MAINTENANCE
}

enum BookingStatus {
  PENDING
  PAID
  CANCELLED
}

enum PaymentStatus {
  PENDING
  SUCCESS
  FAILED
  REFUNDED
}

model User {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  password  String
  role      Role     @default(USER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  tenants  Tenant[]
  bookings Booking[]
}

model Tenant {
  id          String       @id @default(uuid())
  name        String
  address     String
  photo       String?
  description String?
  status      TenantStatus @default(PENDING)
  ownerId     String
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  owner    User      @relation(fields: [ownerId], references: [id])
  fields   Field[]
  bookings Booking[]
}

model Field {
  id           String      @id @default(uuid())
  name         String
  type         FieldType
  pricePerHour Decimal     @db.Decimal(10, 2)
  status       FieldStatus @default(ACTIVE)
  tenantId     String
  openTime     String
  closeTime    String
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt

  tenant   Tenant    @relation(fields: [tenantId], references: [id])
  bookings Booking[]
}

model Booking {
  id          String        @id @default(uuid())
  userId      String
  fieldId     String
  tenantId    String
  date        DateTime
  startTime   String
  endTime     String
  totalPrice  Decimal       @db.Decimal(10, 2)
  status      BookingStatus @default(PENDING)
  cancelledBy String?
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  user    User     @relation(fields: [userId], references: [id])
  field   Field    @relation(fields: [fieldId], references: [id])
  tenant  Tenant   @relation(fields: [tenantId], references: [id])
  payment Payment?
}

model Payment {
  id          String        @id @default(uuid())
  bookingId   String        @unique
  paymentLink String?
  amount      Decimal       @db.Decimal(10, 2)
  status      PaymentStatus @default(PENDING)
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  booking Booking @relation(fields: [bookingId], references: [id])
}
'@
Write-File "$root\prisma\schema.prisma" $content

# ==============================================================
# FILE 2  -  server/package.json
# ==============================================================
$content = @'
{
  "name": "sewatempat-server",
  "version": "1.0.0",
  "main": "src/server.js",
  "scripts": {
    "dev": "nodemon src/server.js",
    "start": "node src/server.js",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:studio": "prisma studio"
  },
  "dependencies": {
    "@prisma/client": "^5.13.0",
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "jsonwebtoken": "^9.0.2",
    "morgan": "^1.10.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.0",
    "prisma": "^5.13.0"
  }
}
'@
Write-File "$root\package.json" $content

# ==============================================================
# FILE 3  -  server/.env.example
# ==============================================================
$content = @'
DATABASE_URL="postgresql://user:password@localhost:5432/sewatempat_db"
JWT_SECRET="your_super_secret_jwt_key_change_this_in_production"
JWT_EXPIRES_IN="7d"
PORT=5000
CLIENT_URL="http://localhost:3000"
PLATFORM_COMMISSION=0.10
'@
Write-File "$root\.env.example" $content

# ==============================================================
# FILE 4  -  server/src/utils/prisma.js
# ==============================================================
$content = @'
const { PrismaClient } = require('@prisma/client');

const globalForPrisma = global;

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['query', 'error', 'warn'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

module.exports = prisma;
'@
Write-File "$root\src\utils\prisma.js" $content

# ==============================================================
# FILE 5  -  server/src/utils/response.js
# ==============================================================
$content = @'
const successResponse = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

const errorResponse = (
  res,
  message = 'Internal Server Error',
  statusCode = 500,
  errors = null
) => {
  const body = { success: false, message };
  if (errors !== null) body.errors = errors;
  return res.status(statusCode).json(body);
};

module.exports = { successResponse, errorResponse };
'@
Write-File "$root\src\utils\response.js" $content

# ==============================================================
# FILE 6  -  server/src/middlewares/auth.middleware.js
# ==============================================================
$content = @'
const jwt = require('jsonwebtoken');
const { errorResponse } = require('../utils/response');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return errorResponse(res, 'Access denied. No token provided.', 401);
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return errorResponse(res, 'Token has expired. Please log in again.', 401);
    }
    return errorResponse(res, 'Invalid token.', 401);
  }
};

const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Access denied. Not authenticated.', 401);
    }

    if (!roles.includes(req.user.role)) {
      return errorResponse(
        res,
        `Access denied. Required role(s): ${roles.join(', ')}. Your role: ${req.user.role}.`,
        403
      );
    }

    next();
  };
};

module.exports = { verifyToken, checkRole };
'@
Write-File "$root\src\middlewares\auth.middleware.js" $content

# ==============================================================
# FILE 7  -  server/src/middlewares/error.middleware.js
# ==============================================================
$content = @'
const { errorResponse } = require('../utils/response');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error('❌ Unhandled Error:', err);

  if (err.code === 'P2002') {
    const field = err.meta?.target?.join(', ') || 'field';
    return errorResponse(res, `A record with this ${field} already exists.`, 409);
  }

  if (err.code === 'P2025') {
    return errorResponse(res, 'Record not found.', 404);
  }

  if (err.code === 'P2003') {
    return errorResponse(res, 'Related record not found (foreign key constraint failed).', 400);
  }

  if (err.name === 'JsonWebTokenError') {
    return errorResponse(res, 'Invalid token.', 401);
  }

  if (err.name === 'TokenExpiredError') {
    return errorResponse(res, 'Token has expired.', 401);
  }

  if (err.statusCode) {
    return errorResponse(res, err.message, err.statusCode);
  }

  return errorResponse(
    res,
    process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
    500
  );
};

module.exports = errorHandler;
'@
Write-File "$root\src\middlewares\error.middleware.js" $content

# ==============================================================
# FILE 8  -  server/src/controllers/auth.controller.js
# ==============================================================
$content = @'
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');
const { successResponse, errorResponse } = require('../utils/response');

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return errorResponse(res, 'Name, email, and password are required.', 400);
    }

    if (password.length < 6) {
      return errorResponse(res, 'Password must be at least 6 characters long.', 400);
    }

    const allowedRoles = ['USER', 'TENANT_OWNER'];
    const userRole = role && allowedRoles.includes(role) ? role : 'USER';

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return errorResponse(res, 'An account with this email already exists.', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        role: userRole,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return successResponse(res, user, 'Account created successfully.', 201);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 'Email and password are required.', 400);
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      return errorResponse(res, 'Invalid email or password.', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return errorResponse(res, 'Invalid email or password.', 401);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return successResponse(
      res,
      {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      'Login successful.'
    );
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return errorResponse(res, 'User not found.', 404);
    }

    return successResponse(res, user, 'Profile retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe };
'@
Write-File "$root\src\controllers\auth.controller.js" $content

# ==============================================================
# FILE 9  -  server/src/controllers/admin.controller.js
# ==============================================================
$content = @'
const prisma = require('../utils/prisma');
const { successResponse, errorResponse } = require('../utils/response');

const getAllTenants = async (req, res, next) => {
  try {
    const { status } = req.query;

    const where = {};
    if (status) where.status = status;

    const tenants = await prisma.tenant.findMany({
      where,
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { fields: true, bookings: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(res, tenants, 'Tenants retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const approveTenant = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tenant = await prisma.tenant.findUnique({ where: { id } });
    if (!tenant) {
      return errorResponse(res, 'Tenant not found.', 404);
    }

    if (tenant.status === 'APPROVED') {
      return errorResponse(res, 'Tenant is already approved.', 400);
    }

    const updated = await prisma.tenant.update({
      where: { id },
      data: { status: 'APPROVED' },
      include: {
        owner: { select: { id: true, name: true, email: true } },
      },
    });

    console.log(`📧 Notification: Tenant "${updated.name}" (owner: ${updated.owner.email}) has been APPROVED.`);

    return successResponse(res, updated, 'Tenant approved successfully.');
  } catch (error) {
    next(error);
  }
};

const rejectTenant = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tenant = await prisma.tenant.findUnique({ where: { id } });
    if (!tenant) {
      return errorResponse(res, 'Tenant not found.', 404);
    }

    if (tenant.status === 'REJECTED') {
      return errorResponse(res, 'Tenant is already rejected.', 400);
    }

    const updated = await prisma.tenant.update({
      where: { id },
      data: { status: 'REJECTED' },
      include: {
        owner: { select: { id: true, name: true, email: true } },
      },
    });

    console.log(`📧 Notification: Tenant "${updated.name}" (owner: ${updated.owner.email}) has been REJECTED.`);

    return successResponse(res, updated, 'Tenant rejected successfully.');
  } catch (error) {
    next(error);
  }
};

const getGlobalStats = async (req, res, next) => {
  try {
    const totalBookings = await prisma.booking.count();

    const revenueAgg = await prisma.payment.aggregate({
      where: { status: 'SUCCESS' },
      _sum: { amount: true },
    });
    const totalRevenue = Number(revenueAgg._sum.amount || 0);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const recentBookings = await prisma.booking.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true },
    });

    const bookingsPerDayMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      bookingsPerDayMap[d.toISOString().split('T')[0]] = 0;
    }

    recentBookings.forEach((b) => {
      const key = b.createdAt.toISOString().split('T')[0];
      if (bookingsPerDayMap[key] !== undefined) {
        bookingsPerDayMap[key]++;
      }
    });

    const bookingsPerDay = Object.entries(bookingsPerDayMap).map(([date, count]) => ({
      date,
      count,
    }));

    const tenants = await prisma.tenant.findMany({
      where: { status: 'APPROVED' },
      select: {
        id: true,
        name: true,
        _count: { select: { bookings: true } },
        bookings: {
          where: { payment: { status: 'SUCCESS' } },
          select: { payment: { select: { amount: true } } },
        },
      },
    });

    const topTenants = tenants
      .map((t) => ({
        id: t.id,
        name: t.name,
        totalBookings: t._count.bookings,
        totalRevenue: t.bookings.reduce(
          (sum, b) => sum + Number(b.payment?.amount || 0),
          0
        ),
      }))
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, 5);

    return successResponse(
      res,
      { totalBookings, totalRevenue, bookingsPerDay, topTenants },
      'Global stats retrieved successfully.'
    );
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllTenants, approveTenant, rejectTenant, getGlobalStats };
'@
Write-File "$root\src\controllers\admin.controller.js" $content

# ==============================================================
# FILE 10  -  server/src/controllers/tenant.controller.js
# ==============================================================
$content = @'
const prisma = require('../utils/prisma');
const { successResponse, errorResponse } = require('../utils/response');

const registerTenant = async (req, res, next) => {
  try {
    const { name, address, photo, description } = req.body;

    if (!name || !address) {
      return errorResponse(res, 'Tenant name and address are required.', 400);
    }

    const existing = await prisma.tenant.findFirst({
      where: { ownerId: req.user.id },
    });
    if (existing) {
      return errorResponse(
        res,
        'You already have a registered tenant. Each account may only manage one tenant.',
        409
      );
    }

    const tenant = await prisma.tenant.create({
      data: {
        name: name.trim(),
        address: address.trim(),
        photo: photo || null,
        description: description || null,
        ownerId: req.user.id,
      },
    });

    console.log(
      `📧 Notification: New tenant "${tenant.name}" has been submitted and is awaiting admin approval.`
    );

    return successResponse(res, tenant, 'Tenant registered successfully. Awaiting admin approval.', 201);
  } catch (error) {
    next(error);
  }
};

const getMyTenant = async (req, res, next) => {
  try {
    const tenant = await prisma.tenant.findFirst({
      where: { ownerId: req.user.id },
      include: {
        fields: { orderBy: { createdAt: 'asc' } },
        _count: { select: { bookings: true, fields: true } },
      },
    });

    if (!tenant) {
      return errorResponse(res, 'You do not have a registered tenant yet.', 404);
    }

    return successResponse(res, tenant, 'Tenant retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const updateTenant = async (req, res, next) => {
  try {
    const { name, address, photo, description } = req.body;

    const tenant = await prisma.tenant.findFirst({
      where: { ownerId: req.user.id },
    });

    if (!tenant) {
      return errorResponse(res, 'You do not have a registered tenant yet.', 404);
    }

    const updated = await prisma.tenant.update({
      where: { id: tenant.id },
      data: {
        ...(name && { name: name.trim() }),
        ...(address && { address: address.trim() }),
        ...(photo !== undefined && { photo }),
        ...(description !== undefined && { description }),
      },
    });

    return successResponse(res, updated, 'Tenant updated successfully.');
  } catch (error) {
    next(error);
  }
};

const getTenantById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tenant = await prisma.tenant.findFirst({
      where: { id, status: 'APPROVED' },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        fields: {
          where: { status: 'ACTIVE' },
          orderBy: { name: 'asc' },
        },
        _count: { select: { fields: true } },
      },
    });

    if (!tenant) {
      return errorResponse(res, 'Tenant not found or not yet approved.', 404);
    }

    return successResponse(res, tenant, 'Tenant retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const getAllApprovedTenants = async (req, res, next) => {
  try {
    const { search } = req.query;

    const tenants = await prisma.tenant.findMany({
      where: {
        status: 'APPROVED',
        ...(search && {
          name: { contains: search, mode: 'insensitive' },
        }),
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        _count: { select: { fields: true, bookings: true } },
      },
      orderBy: { name: 'asc' },
    });

    return successResponse(res, tenants, 'Tenants retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const getTenantStats = async (req, res, next) => {
  try {
    const tenant = await prisma.tenant.findFirst({
      where: { ownerId: req.user.id },
    });

    if (!tenant) {
      return errorResponse(res, 'You do not have a registered tenant yet.', 404);
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const todayBookings = await prisma.booking.count({
      where: {
        tenantId: tenant.id,
        date: { gte: todayStart, lte: todayEnd },
      },
    });

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthlyAgg = await prisma.payment.aggregate({
      where: {
        status: 'SUCCESS',
        booking: {
          tenantId: tenant.id,
          date: { gte: monthStart },
        },
      },
      _sum: { amount: true },
    });

    const commission = parseFloat(process.env.PLATFORM_COMMISSION || '0.10');
    const gross = Number(monthlyAgg._sum.amount || 0);
    const commissionAmount = gross * commission;
    const net = gross - commissionAmount;

    const totalFields = await prisma.field.count({
      where: { tenantId: tenant.id },
    });

    const activeFields = await prisma.field.count({
      where: { tenantId: tenant.id, status: 'ACTIVE' },
    });

    return successResponse(
      res,
      {
        todayBookings,
        monthlyRevenue: {
          gross,
          commissionRate: commission,
          commissionAmount,
          net,
        },
        totalFields,
        activeFields,
      },
      'Stats retrieved successfully.'
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerTenant,
  getMyTenant,
  updateTenant,
  getTenantById,
  getAllApprovedTenants,
  getTenantStats,
};
'@
Write-File "$root\src\controllers\tenant.controller.js" $content

# ==============================================================
# FILE 11  -  server/src/controllers/field.controller.js
# ==============================================================
$content = @'
const prisma = require('../utils/prisma');
const { successResponse, errorResponse } = require('../utils/response');

const VALID_FIELD_TYPES = ['FUTSAL', 'BADMINTON', 'BILLIARD', 'BASKETBALL', 'VOLLEYBALL'];
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

const getOwnerTenant = (userId) =>
  prisma.tenant.findFirst({ where: { ownerId: userId } });

const createField = async (req, res, next) => {
  try {
    const { name, type, pricePerHour, openTime, closeTime } = req.body;

    if (!name || !type || pricePerHour == null || !openTime || !closeTime) {
      return errorResponse(
        res,
        'name, type, pricePerHour, openTime, and closeTime are all required.',
        400
      );
    }

    if (!VALID_FIELD_TYPES.includes(type)) {
      return errorResponse(res, `Invalid type. Allowed: ${VALID_FIELD_TYPES.join(', ')}`, 400);
    }

    if (!TIME_REGEX.test(openTime) || !TIME_REGEX.test(closeTime)) {
      return errorResponse(res, 'openTime and closeTime must be in HH:MM format (e.g. "06:00").', 400);
    }

    if (openTime >= closeTime) {
      return errorResponse(res, 'openTime must be earlier than closeTime.', 400);
    }

    if (isNaN(Number(pricePerHour)) || Number(pricePerHour) <= 0) {
      return errorResponse(res, 'pricePerHour must be a positive number.', 400);
    }

    const tenant = await getOwnerTenant(req.user.id);
    if (!tenant) {
      return errorResponse(res, 'You do not have a registered tenant.', 404);
    }

    if (tenant.status !== 'APPROVED') {
      return errorResponse(
        res,
        'Your tenant must be approved by an admin before you can add fields.',
        403
      );
    }

    const field = await prisma.field.create({
      data: {
        name: name.trim(),
        type,
        pricePerHour: Number(pricePerHour),
        openTime,
        closeTime,
        tenantId: tenant.id,
      },
    });

    return successResponse(res, field, 'Field created successfully.', 201);
  } catch (error) {
    next(error);
  }
};

const updateField = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, type, pricePerHour, openTime, closeTime, status } = req.body;

    const tenant = await getOwnerTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'You do not have a registered tenant.', 404);

    const field = await prisma.field.findUnique({ where: { id } });
    if (!field) return errorResponse(res, 'Field not found.', 404);

    if (field.tenantId !== tenant.id) {
      return errorResponse(res, 'Access denied. This field does not belong to your tenant.', 403);
    }

    if (type && !VALID_FIELD_TYPES.includes(type)) {
      return errorResponse(res, `Invalid type. Allowed: ${VALID_FIELD_TYPES.join(', ')}`, 400);
    }

    if (openTime && !TIME_REGEX.test(openTime)) {
      return errorResponse(res, 'openTime must be in HH:MM format.', 400);
    }
    if (closeTime && !TIME_REGEX.test(closeTime)) {
      return errorResponse(res, 'closeTime must be in HH:MM format.', 400);
    }

    const resolvedOpen = openTime || field.openTime;
    const resolvedClose = closeTime || field.closeTime;
    if (resolvedOpen >= resolvedClose) {
      return errorResponse(res, 'openTime must be earlier than closeTime.', 400);
    }

    if (pricePerHour != null && (isNaN(Number(pricePerHour)) || Number(pricePerHour) <= 0)) {
      return errorResponse(res, 'pricePerHour must be a positive number.', 400);
    }

    const updated = await prisma.field.update({
      where: { id },
      data: {
        ...(name && { name: name.trim() }),
        ...(type && { type }),
        ...(pricePerHour != null && { pricePerHour: Number(pricePerHour) }),
        ...(openTime && { openTime }),
        ...(closeTime && { closeTime }),
        ...(status && { status }),
      },
    });

    return successResponse(res, updated, 'Field updated successfully.');
  } catch (error) {
    next(error);
  }
};

const deleteField = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tenant = await getOwnerTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'You do not have a registered tenant.', 404);

    const field = await prisma.field.findUnique({ where: { id } });
    if (!field) return errorResponse(res, 'Field not found.', 404);

    if (field.tenantId !== tenant.id) {
      return errorResponse(res, 'Access denied. This field does not belong to your tenant.', 403);
    }

    const activeBookingCount = await prisma.booking.count({
      where: { fieldId: id, status: { in: ['PENDING', 'PAID'] } },
    });

    if (activeBookingCount > 0) {
      return errorResponse(
        res,
        `Cannot delete: this field has ${activeBookingCount} active booking(s). Cancel them first.`,
        400
      );
    }

    await prisma.field.delete({ where: { id } });

    return successResponse(res, null, 'Field deleted successfully.');
  } catch (error) {
    next(error);
  }
};

const setMaintenance = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tenant = await getOwnerTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'You do not have a registered tenant.', 404);

    const field = await prisma.field.findUnique({ where: { id } });
    if (!field) return errorResponse(res, 'Field not found.', 404);

    if (field.tenantId !== tenant.id) {
      return errorResponse(res, 'Access denied. This field does not belong to your tenant.', 403);
    }

    const newStatus = field.status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE';

    const updated = await prisma.field.update({
      where: { id },
      data: { status: newStatus },
    });

    console.log(`📧 Notification: Field "${updated.name}" status changed to ${newStatus}.`);

    return successResponse(res, updated, `Field is now set to ${newStatus}.`);
  } catch (error) {
    next(error);
  }
};

const getFieldsByTenant = async (req, res, next) => {
  try {
    const { tenantId } = req.params;

    const tenant = await prisma.tenant.findFirst({
      where: { id: tenantId, status: 'APPROVED' },
    });

    if (!tenant) {
      return errorResponse(res, 'Tenant not found or not yet approved.', 404);
    }

    const fields = await prisma.field.findMany({
      where: { tenantId, status: 'ACTIVE' },
      orderBy: { name: 'asc' },
    });

    return successResponse(res, fields, 'Fields retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const getFieldById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const field = await prisma.field.findUnique({
      where: { id },
      include: {
        tenant: {
          select: { id: true, name: true, address: true, status: true },
        },
      },
    });

    if (!field) return errorResponse(res, 'Field not found.', 404);

    return successResponse(res, field, 'Field retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const getTenantFields = async (req, res, next) => {
  try {
    const tenant = await getOwnerTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'You do not have a registered tenant.', 404);

    const fields = await prisma.field.findMany({
      where: { tenantId: tenant.id },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(res, fields, 'Fields retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createField,
  updateField,
  deleteField,
  setMaintenance,
  getFieldsByTenant,
  getFieldById,
  getTenantFields,
};
'@
Write-File "$root\src\controllers\field.controller.js" $content

# ==============================================================
# FILE 12  -  server/src/controllers/booking.controller.js
# ==============================================================
$content = @'
const prisma = require('../utils/prisma');
const { successResponse, errorResponse } = require('../utils/response');

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

const timesOverlap = (s1, e1, s2, e2) => s1 < e2 && e1 > s2;

const parseDateRange = (dateStr) => {
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) return null;

  const start = new Date(dateStr);
  start.setUTCHours(0, 0, 0, 0);

  const end = new Date(dateStr);
  end.setUTCHours(23, 59, 59, 999);

  return { start, end };
};

const checkAvailability = async (req, res, next) => {
  try {
    const { fieldId, date } = req.query;

    if (!fieldId || !date) {
      return errorResponse(res, 'Both fieldId and date query parameters are required.', 400);
    }

    const range = parseDateRange(date);
    if (!range) {
      return errorResponse(res, 'Invalid date format. Use YYYY-MM-DD.', 400);
    }

    const field = await prisma.field.findUnique({ where: { id: fieldId } });
    if (!field) return errorResponse(res, 'Field not found.', 404);

    const bookedSlots = await prisma.booking.findMany({
      where: {
        fieldId,
        date: { gte: range.start, lte: range.end },
        status: { in: ['PENDING', 'PAID'] },
      },
      select: { id: true, startTime: true, endTime: true, status: true },
      orderBy: { startTime: 'asc' },
    });

    return successResponse(
      res,
      {
        field: {
          id: field.id,
          name: field.name,
          type: field.type,
          openTime: field.openTime,
          closeTime: field.closeTime,
          status: field.status,
        },
        date,
        bookedSlots,
      },
      'Availability retrieved successfully.'
    );
  } catch (error) {
    next(error);
  }
};

const createBooking = async (req, res, next) => {
  try {
    const { fieldId, date, startTime, endTime } = req.body;

    if (!fieldId || !date || !startTime || !endTime) {
      return errorResponse(res, 'fieldId, date, startTime, and endTime are required.', 400);
    }

    if (!TIME_REGEX.test(startTime) || !TIME_REGEX.test(endTime)) {
      return errorResponse(res, 'startTime and endTime must be in HH:MM format (e.g. "08:00").', 400);
    }

    if (startTime >= endTime) {
      return errorResponse(res, 'startTime must be earlier than endTime.', 400);
    }

    const range = parseDateRange(date);
    if (!range) {
      return errorResponse(res, 'Invalid date format. Use YYYY-MM-DD.', 400);
    }

    const field = await prisma.field.findUnique({
      where: { id: fieldId },
      include: { tenant: { select: { id: true, status: true, name: true } } },
    });

    if (!field) return errorResponse(res, 'Field not found.', 404);

    if (field.status !== 'ACTIVE') {
      return errorResponse(res, 'This field is currently under maintenance and not available for booking.', 400);
    }

    if (field.tenant.status !== 'APPROVED') {
      return errorResponse(res, 'The facility hosting this field is not yet approved.', 400);
    }

    if (startTime < field.openTime || endTime > field.closeTime) {
      return errorResponse(
        res,
        `Booking time must be within operating hours: ${field.openTime} - ${field.closeTime}.`,
        400
      );
    }

    const existingBookings = await prisma.booking.findMany({
      where: {
        fieldId,
        date: { gte: range.start, lte: range.end },
        status: { in: ['PENDING', 'PAID'] },
      },
      select: { startTime: true, endTime: true },
    });

    const conflict = existingBookings.find((b) =>
      timesOverlap(startTime, endTime, b.startTime, b.endTime)
    );

    if (conflict) {
      return errorResponse(
        res,
        `Time slot conflict: the field is already booked from ${conflict.startTime} to ${conflict.endTime}.`,
        409
      );
    }

    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    const durationHours = (eh * 60 + em - (sh * 60 + sm)) / 60;
    const totalPrice = parseFloat((durationHours * Number(field.pricePerHour)).toFixed(2));

    const result = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.create({
        data: {
          userId: req.user.id,
          fieldId,
          tenantId: field.tenant.id,
          date: range.start,
          startTime,
          endTime,
          totalPrice,
          status: 'PENDING',
        },
      });

      const payment = await tx.payment.create({
        data: {
          bookingId: booking.id,
          amount: totalPrice,
          status: 'PENDING',
          paymentLink: `https://pay.sewatempat.com/invoice/${booking.id}`,
        },
      });

      return { booking, payment };
    });

    console.log(
      `📧 Notification: New booking #${result.booking.id} for field "${field.name}" on ${date} ` +
        `(${startTime}-${endTime}). Total: Rp ${totalPrice.toLocaleString('id-ID')}`
    );

    return successResponse(res, result, 'Booking created successfully.', 201);
  } catch (error) {
    next(error);
  }
};

const getUserBookings = async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      include: {
        field: { select: { id: true, name: true, type: true } },
        tenant: { select: { id: true, name: true, address: true } },
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(res, bookings, 'Bookings retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, id: userId } = req.user;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        field: true,
        tenant: { select: { id: true, name: true, address: true } },
        payment: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!booking) return errorResponse(res, 'Booking not found.', 404);

    if (role === 'USER' && booking.userId !== userId) {
      return errorResponse(res, 'Access denied.', 403);
    }

    if (role === 'TENANT_OWNER') {
      const tenant = await prisma.tenant.findFirst({ where: { ownerId: userId } });
      if (!tenant || booking.tenantId !== tenant.id) {
        return errorResponse(res, 'Access denied.', 403);
      }
    }

    return successResponse(res, booking, 'Booking retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, id: userId } = req.user;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        payment: true,
        field: { select: { name: true } },
        user: { select: { email: true, name: true } },
      },
    });

    if (!booking) return errorResponse(res, 'Booking not found.', 404);

    if (booking.status === 'CANCELLED') {
      return errorResponse(res, 'This booking has already been cancelled.', 400);
    }

    let cancelledBy;

    if (role === 'USER') {
      if (booking.userId !== userId) return errorResponse(res, 'Access denied.', 403);
      if (booking.status !== 'PENDING') {
        return errorResponse(
          res,
          'Users may only cancel PENDING bookings. Contact the facility for PAID bookings.',
          400
        );
      }
      cancelledBy = 'USER';
    } else if (role === 'TENANT_OWNER') {
      const tenant = await prisma.tenant.findFirst({ where: { ownerId: userId } });
      if (!tenant || booking.tenantId !== tenant.id) {
        return errorResponse(res, 'Access denied.', 403);
      }
      cancelledBy = 'TENANT';
    } else if (role === 'MEGA_ADMIN') {
      cancelledBy = 'ADMIN';
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedBooking = await tx.booking.update({
        where: { id },
        data: { status: 'CANCELLED', cancelledBy },
      });

      let updatedPayment = null;
      if (booking.payment) {
        updatedPayment = await tx.payment.update({
          where: { id: booking.payment.id },
          data: { status: 'REFUNDED' },
        });
      }

      return { booking: updatedBooking, payment: updatedPayment };
    });

    console.log(
      `📧 Notification: Booking #${id} for "${booking.field.name}" cancelled by ${cancelledBy}.`
    );
    console.log(
      `📧 Notification: User ${booking.user.email} has been notified about the cancellation.`
    );

    return successResponse(res, result, 'Booking cancelled successfully.');
  } catch (error) {
    next(error);
  }
};

const getTenantBookings = async (req, res, next) => {
  try {
    const { date } = req.query;

    const tenant = await prisma.tenant.findFirst({ where: { ownerId: req.user.id } });
    if (!tenant) return errorResponse(res, 'You do not have a registered tenant.', 404);

    let dateFilter = {};
    if (date) {
      const range = parseDateRange(date);
      if (!range) return errorResponse(res, 'Invalid date format. Use YYYY-MM-DD.', 400);
      dateFilter = { date: { gte: range.start, lte: range.end } };
    }

    const bookings = await prisma.booking.findMany({
      where: { tenantId: tenant.id, ...dateFilter },
      include: {
        field: { select: { id: true, name: true, type: true } },
        user: { select: { id: true, name: true, email: true } },
        payment: true,
      },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
    });

    return successResponse(res, bookings, 'Bookings retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  checkAvailability,
  createBooking,
  getUserBookings,
  getBookingById,
  cancelBooking,
  getTenantBookings,
};
'@
Write-File "$root\src\controllers\booking.controller.js" $content

# ==============================================================
# FILE 13  -  server/src/controllers/payment.controller.js
# ==============================================================
$content = @'
const prisma = require('../utils/prisma');
const { successResponse, errorResponse } = require('../utils/response');

const VALID_PAYMENT_STATUSES = ['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'];

const getPaymentByBookingId = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const { role, id: userId } = req.user;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { payment: true },
    });

    if (!booking) return errorResponse(res, 'Booking not found.', 404);

    if (role === 'USER' && booking.userId !== userId) {
      return errorResponse(res, 'Access denied.', 403);
    }

    if (role === 'TENANT_OWNER') {
      const tenant = await prisma.tenant.findFirst({ where: { ownerId: userId } });
      if (!tenant || booking.tenantId !== tenant.id) {
        return errorResponse(res, 'Access denied.', 403);
      }
    }

    if (!booking.payment) {
      return errorResponse(res, 'No payment record found for this booking.', 404);
    }

    return successResponse(res, booking.payment, 'Payment retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const updatePaymentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const { role, id: userId } = req.user;

    if (!status) {
      return errorResponse(res, 'status is required in the request body.', 400);
    }

    if (!VALID_PAYMENT_STATUSES.includes(status)) {
      return errorResponse(
        res,
        `Invalid status. Allowed values: ${VALID_PAYMENT_STATUSES.join(', ')}`,
        400
      );
    }

    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        booking: {
          include: {
            user: { select: { email: true } },
          },
        },
      },
    });

    if (!payment) return errorResponse(res, 'Payment not found.', 404);

    if (role === 'USER' && payment.booking.userId !== userId) {
      return errorResponse(res, 'Access denied.', 403);
    }

    if (role === 'TENANT_OWNER') {
      const tenant = await prisma.tenant.findFirst({ where: { ownerId: userId } });
      if (!tenant || payment.booking.tenantId !== tenant.id) {
        return errorResponse(res, 'Access denied.', 403);
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id },
        data: { status },
      });

      let updatedBooking = null;

      if (status === 'SUCCESS') {
        updatedBooking = await tx.booking.update({
          where: { id: payment.bookingId },
          data: { status: 'PAID' },
        });
        console.log(
          `📧 Notification: Payment #${id} succeeded. Booking #${payment.bookingId} is now PAID.`
        );
        console.log(
          `📧 Notification: Confirmation email sent to ${payment.booking.user.email}.`
        );
      } else if (status === 'FAILED') {
        console.log(
          `📧 Notification: Payment #${id} FAILED for booking #${payment.bookingId}. User: ${payment.booking.user.email}.`
        );
      } else if (status === 'REFUNDED') {
        updatedBooking = await tx.booking.update({
          where: { id: payment.bookingId },
          data: { status: 'CANCELLED', cancelledBy: 'REFUND' },
        });
        console.log(
          `📧 Notification: Payment #${id} refunded. Booking #${payment.bookingId} cancelled. User: ${payment.booking.user.email}.`
        );
      }

      return { payment: updatedPayment, booking: updatedBooking };
    });

    return successResponse(res, result, 'Payment status updated successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = { getPaymentByBookingId, updatePaymentStatus };
'@
Write-File "$root\src\controllers\payment.controller.js" $content

# ==============================================================
# FILE 14  -  server/src/routes/auth.routes.js
# ==============================================================
$content = @'
const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/auth.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', verifyToken, getMe);

module.exports = router;
'@
Write-File "$root\src\routes\auth.routes.js" $content

# ==============================================================
# FILE 15  -  server/src/routes/admin.routes.js
# ==============================================================
$content = @'
const express = require('express');
const router = express.Router();
const {
  getAllTenants,
  approveTenant,
  rejectTenant,
  getGlobalStats,
} = require('../controllers/admin.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

router.use(verifyToken, checkRole('MEGA_ADMIN'));

router.get('/tenants', getAllTenants);
router.patch('/tenants/:id/approve', approveTenant);
router.patch('/tenants/:id/reject', rejectTenant);
router.get('/stats', getGlobalStats);

module.exports = router;
'@
Write-File "$root\src\routes\admin.routes.js" $content

# ==============================================================
# FILE 16  -  server/src/routes/tenant.routes.js
# ==============================================================
$content = @'
const express = require('express');
const router = express.Router();
const {
  registerTenant,
  getMyTenant,
  updateTenant,
  getTenantById,
  getAllApprovedTenants,
  getTenantStats,
} = require('../controllers/tenant.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

router.post('/register', verifyToken, checkRole('TENANT_OWNER'), registerTenant);
router.get('/my', verifyToken, checkRole('TENANT_OWNER'), getMyTenant);
router.get('/my/stats', verifyToken, checkRole('TENANT_OWNER'), getTenantStats);
router.put('/my', verifyToken, checkRole('TENANT_OWNER'), updateTenant);

router.get('/', getAllApprovedTenants);
router.get('/:id', getTenantById);

module.exports = router;
'@
Write-File "$root\src\routes\tenant.routes.js" $content

# ==============================================================
# FILE 17  -  server/src/routes/field.routes.js
# ==============================================================
$content = @'
const express = require('express');
const router = express.Router();
const {
  createField,
  updateField,
  deleteField,
  setMaintenance,
  getFieldsByTenant,
  getFieldById,
  getTenantFields,
} = require('../controllers/field.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

router.post('/', verifyToken, checkRole('TENANT_OWNER'), createField);
router.get('/my', verifyToken, checkRole('TENANT_OWNER'), getTenantFields);
router.get('/tenant/:tenantId', getFieldsByTenant);
router.put('/:id', verifyToken, checkRole('TENANT_OWNER'), updateField);
router.delete('/:id', verifyToken, checkRole('TENANT_OWNER'), deleteField);
router.patch('/:id/maintenance', verifyToken, checkRole('TENANT_OWNER'), setMaintenance);
router.get('/:id', getFieldById);

module.exports = router;
'@
Write-File "$root\src\routes\field.routes.js" $content

# ==============================================================
# FILE 18  -  server/src/routes/booking.routes.js
# ==============================================================
$content = @'
const express = require('express');
const router = express.Router();
const {
  checkAvailability,
  createBooking,
  getUserBookings,
  getBookingById,
  cancelBooking,
  getTenantBookings,
} = require('../controllers/booking.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

router.get('/availability', checkAvailability);
router.post('/', verifyToken, checkRole('USER'), createBooking);
router.get('/my', verifyToken, getUserBookings);
router.get('/tenant', verifyToken, checkRole('TENANT_OWNER'), getTenantBookings);
router.get('/:id', verifyToken, getBookingById);
router.patch('/:id/cancel', verifyToken, cancelBooking);

module.exports = router;
'@
Write-File "$root\src\routes\booking.routes.js" $content

# ==============================================================
# FILE 19  -  server/src/routes/payment.routes.js
# ==============================================================
$content = @'
const express = require('express');
const router = express.Router();
const {
  getPaymentByBookingId,
  updatePaymentStatus,
} = require('../controllers/payment.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/booking/:bookingId', verifyToken, getPaymentByBookingId);
router.patch('/:id/status', verifyToken, updatePaymentStatus);

module.exports = router;
'@
Write-File "$root\src\routes\payment.routes.js" $content

# ==============================================================
# FILE 20  -  server/src/app.js
# ==============================================================
$content = @'
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const errorHandler = require('./middlewares/error.middleware');

const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const tenantRoutes = require('./routes/tenant.routes');
const fieldRoutes = require('./routes/field.routes');
const bookingRoutes = require('./routes/booking.routes');
const paymentRoutes = require('./routes/payment.routes');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);

app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'SewaTempat API is running.',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/fields', fieldRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
});

app.use(errorHandler);

module.exports = app;
'@
Write-File "$root\src\app.js" $content

# ==============================================================
# FILE 21  -  server/src/server.js
# ==============================================================
$content = @'
require('dotenv').config();

const app = require('./app');
const prisma = require('./utils/prisma');

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully.');

    app.listen(PORT, () => {
      console.log('');
      console.log('🚀 SewaTempat server is running!');
      console.log(`📡 Port       : ${PORT}`);
      console.log(`🌐 API Base   : http://localhost:${PORT}/api`);
      console.log(`💚 Health     : http://localhost:${PORT}/health`);
      console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

start();
'@
Write-File "$root\src\server.js" $content

# ==============================================================
# Done
# ==============================================================
Write-Host ""
Write-Host "=================================================" -ForegroundColor Yellow
Write-Host "   All 21 files created successfully!" -ForegroundColor Green
Write-Host "=================================================" -ForegroundColor Yellow
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. cd E:\ZedProject\SewaTempat\server"
Write-Host "  2. Copy .env.example to .env and fill in your values"
Write-Host "  3. npm install"
Write-Host "  4. npx prisma migrate dev --name init"
Write-Host "  5. npm run dev"
Write-Host ""
