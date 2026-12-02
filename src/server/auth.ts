import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db, addAuditLog } from './db';
import { AuthSessionUser, PrimaryRole, Permission } from '../types/auth';
import { UserModel } from './models/User';

const DEV_FALLBACK_JWT_SECRET = 'sarwms_dev_secret_key_2026_do_not_use_in_prod';

export class MissingJwtSecretError extends Error {
  constructor() {
    super('FATAL: JWT_SECRET environment variable is missing in production environment.');
    this.name = 'MissingJwtSecretError';
  }
}

export function getJwtSecret(): string {
  const configuredSecret = process.env.JWT_SECRET?.trim();
  if (configuredSecret) {
    return configuredSecret;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new MissingJwtSecretError();
  }
  return DEV_FALLBACK_JWT_SECRET;
}

const TOKEN_EXPIRY = '12h';

export interface AuthenticatedRequest extends Request {
  user?: AuthSessionUser;
}

export function generateToken(user: AuthSessionUser): string {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      permissions: user.permissions,
      departmentId: user.departmentId,
      departmentName: user.departmentName,
      employeeId: user.employeeId,
      studentRollNo: user.studentRollNo,
      classSectionId: user.classSectionId,
      className: user.className,
      studentRoles: user.studentRoles,
      teacherRoles: user.teacherRoles,
      isImpersonating: user.isImpersonating,
      originalAdminId: user.originalAdminId
    },
    getJwtSecret(),
    { expiresIn: TOKEN_EXPIRY }
  );
}

export function tryGenerateToken(user: AuthSessionUser, res: Response): string | null {
  try {
    return generateToken(user);
  } catch (err) {
    if (err instanceof MissingJwtSecretError) {
      console.error(err.message);
      res.status(500).json({ success: false, message: 'Server authentication configuration error.' });
      return null;
    }
    throw err;
  }
}

export function verifyToken(token: string): AuthSessionUser | null {
  const secret = getJwtSecret();
  try {
    const decoded = jwt.verify(token, secret) as AuthSessionUser;
    return decoded;
  } catch (err) {
    return null;
  }
}

export async function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  let token = '';

  // Check Authorization header
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies && req.cookies.sarwms_token) {
    token = req.cookies.sarwms_token;
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required. Please sign in.' });
  }

  let user: AuthSessionUser | null = null;
  try {
    user = verifyToken(token);
  } catch (err) {
    if (err instanceof MissingJwtSecretError) {
      console.error(err.message);
      return res.status(500).json({ success: false, message: 'Server authentication configuration error.' });
    }
    throw err;
  }

  if (!user) {
    return res.status(401).json({ success: false, message: 'Your session has expired. Please sign in again.' });
  }

  // Ensure user is still active in database
  let isActive = false;
  const dbUser = db.users.find(u => u.id === user.id);
  
  if (dbUser) {
    isActive = dbUser.isActive;
  } else {
    try {
      const mongoUser = await UserModel.findOne({ id: user.id });
      if (mongoUser) {
        isActive = mongoUser.isActive;
      }
    } catch (e) {
      console.error('Error fetching user from Mongo in authMiddleware:', e);
    }
  }

  if (!isActive) {
    return res.status(401).json({ success: false, message: 'Account is deactivated or invalid.' });
  }

  // Refresh user data from DB if available (fixes missing classSectionId in old tokens)
  if (dbUser) {
    user.classSectionId = dbUser.classSectionId || user.classSectionId;
    user.className = dbUser.className || user.className;
    user.departmentId = dbUser.departmentId || user.departmentId;
    user.departmentName = dbUser.departmentName || user.departmentName;
  } else {
    try {
      const mongoUser = await UserModel.findOne({ id: user.id }).lean() as any;
      if (mongoUser) {
        user.classSectionId = mongoUser.classSectionId || user.classSectionId;
        user.className = mongoUser.className || user.className;
        user.departmentId = mongoUser.departmentId || user.departmentId;
        user.departmentName = mongoUser.departmentName || user.departmentName;
      }
    } catch(e) {}
  }

  req.user = user;
  next();
}

export function requireRole(...allowedRoles: PrimaryRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      // Audit log forbidden attempt
      addAuditLog(
        req.user,
        'UNAUTHORIZED_ACCESS_ATTEMPT',
        'API_ENDPOINT',
        req.originalUrl,
        undefined,
        `Attempted role ${req.user.role} on route requiring [${allowedRoles.join(', ')}]`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.status(403).json({
        success: false,
        message: `403 Forbidden: Your role (${req.user.role}) is not authorized to access this resource.`
      });
    }

    next();
  };
}

export function requirePermission(permission: Permission) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    if (!req.user.permissions.includes(permission)) {
      addAuditLog(
        req.user,
        'PERMISSION_DENIED',
        'API_ENDPOINT',
        req.originalUrl,
        undefined,
        `Missing permission: ${permission}`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.status(403).json({
        success: false,
        message: `403 Forbidden: Missing required permission [${permission}].`
      });
    }

    next();
  };
}

export function enforceDepartmentScope(req: AuthenticatedRequest, departmentId: string): boolean {
  if (!req.user) return false;
  if (req.user.role === 'ADMIN' || req.user.role === 'ACADEMIC_INCHARGE') {
    return true; // Admin and Academic In-Charge have institution-wide access
  }
  if (req.user.role === 'HOD' || req.user.role === 'TEACHER' || req.user.role === 'CLASS_TEACHER' || req.user.role === 'STUDENT') {
    return req.user.departmentId === departmentId;
  }
  return false;
}
