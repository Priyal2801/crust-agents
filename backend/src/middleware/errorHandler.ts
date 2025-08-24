import { Request, Response, NextFunction } from 'express';

export interface CustomError extends Error {
  statusCode?: number;
  status?: string;
}

export const errorHandler = (
  error: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal Server Error';
  let stack = error.stack;

  // Log error details
  console.error(`Error ${statusCode}: ${message}`);
  console.error(stack);

  // Don't expose stack trace in production
  if (process.env.NODE_ENV === 'production') {
    stack = undefined;
  }

  res.status(statusCode).json({
    error: {
      message,
      statusCode,
      ...(stack && { stack }),
    },
  });
};

// Handle 404 errors
export const notFound = (req: Request, res: Response, next: NextFunction) => {
  const error: CustomError = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};
