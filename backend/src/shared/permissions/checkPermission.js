import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../errors/AppError.js';
import { User } from '../../modules/auth/auth.model.js';
import { ROLES } from './roles.js';

/**
 * Authentication Middleware: Validates Bearer Access Token (AUTH-05, AUTH-06)
 */
export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required. Missing Bearer token.', 401, 'UNAUTHORIZED'));
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return next(new AppError('Access token expired. Please refresh your session.', 401, 'TOKEN_EXPIRED'));
      }
      return next(new AppError('Invalid token signature.', 401, 'INVALID_TOKEN'));
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new AppError('User account associated with token not found.', 401, 'USER_NOT_FOUND'));
    }

    // BR-24: A blocked account cannot log in or perform actions
    if (user.status === 'blocked') {
      return next(new AppError('Account is blocked. Contact support.', 403, 'ACCOUNT_BLOCKED'));
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * RBAC Permission Middleware (AUTH-06)
 * @param {Array<string>} allowedRoles 
 */
export function requireRole(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Forbidden: Role '${req.user.role}' lacks permission for this action.`,
          403,
          'FORBIDDEN'
        )
      );
    }

    next();
  };
}

/**
 * Hospital Tenancy Check (BR-06): Ensures hospital account accesses only its own hospital data
 */
export function requireHospitalTenancy(req, res, next) {
  if (req.user.role === ROLES.HOSPITAL) {
    const targetHospitalId = req.params.hospitalId || req.body.hospitalId || req.query.hospitalId;
    if (targetHospitalId && req.user.hospitalId && req.user.hospitalId.toString() !== targetHospitalId.toString()) {
      return next(new AppError('Forbidden: Cross-hospital access prohibited.', 403, 'CROSS_HOSPITAL_FORBIDDEN'));
    }
  }
  next();
}
