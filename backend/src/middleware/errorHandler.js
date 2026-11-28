import { ZodError } from 'zod';
import env from '../config/environment.js';
import AppError from '../utils/AppError.js';
import { sendError } from '../utils/response.js';

function formatZodErrors(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'request',
    message: issue.message,
  }));
}

function handleMongooseValidationError(error) {
  const errors = Object.values(error.errors || {}).map((err) => ({
    field: err.path,
    message: err.message,
  }));
  return new AppError('Validation failed', 400, errors);
}

function handleMongooseCastError(error) {
  return new AppError(`Invalid value for ${error.path}`, 400, [
    { field: error.path, message: 'Invalid identifier format' },
  ]);
}

function handleDuplicateKeyError(error) {
  const duplicateFields = Object.keys(error.keyPattern || error.keyValue || {});
  const field = duplicateFields[0] || 'resource';
  const message =
    field === 'email'
      ? 'An account with this email already exists'
      : field === 'username'
        ? 'This portfolio username is already taken'
        : field === 'userId'
          ? 'User already owns a portfolio'
          : `Duplicate value for ${field}`;

  return new AppError(message, 409, [{ field, message }]);
}

export function errorHandler(err, _req, res, _next) {
  let normalizedError = err;

  if (err instanceof ZodError) {
    normalizedError = new AppError('Validation failed', 400, formatZodErrors(err));
  } else if (err?.name === 'ValidationError') {
    normalizedError = handleMongooseValidationError(err);
  } else if (err?.name === 'CastError') {
    normalizedError = handleMongooseCastError(err);
  } else if (err?.code === 11000) {
    normalizedError = handleDuplicateKeyError(err);
  } else if (err?.name === 'MulterError') {
    const statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    normalizedError = new AppError(err.message || 'File upload error', statusCode);
  } else if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    normalizedError = new AppError('Invalid or expired authentication token', 401);
  } else if (err?.type === 'entity.too.large') {
    normalizedError = new AppError('Request payload is too large', 413);
  } else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    normalizedError = new AppError('Malformed JSON request body', 400);
  }

  const isOperational = normalizedError instanceof AppError && normalizedError.isOperational;
  const statusCode = isOperational ? normalizedError.statusCode : 500;
  const message =
    isOperational || !env.isProduction
      ? normalizedError.message || 'Internal server error'
      : 'Internal server error';
  const errors = isOperational ? normalizedError.errors || [] : [];

  if (!isOperational && !env.isTest) {
    console.error('[Unhandled Error]', err);
  }

  return sendError(res, {
    statusCode,
    message,
    errors,
  });
}

export default errorHandler;
