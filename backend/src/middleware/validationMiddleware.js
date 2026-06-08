import { validationResult } from 'express-validator';

/**
 * Validates request schema parameters. 
 * If validation fails, returns a 400 Bad Request with details.
 */
export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map((err) => ({
        field: err.path || err.param,
        message: err.msg,
      })),
    });
  }
  next();
};
