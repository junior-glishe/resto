import { ZodError } from 'zod';

export const validate = (schema) => (req, _res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    req.validated = parsed;
    next();
  } catch (err) {
    if (err instanceof ZodError) {
      return next({ status: 400, message: 'Données invalides.', details: err.flatten() });
    }
    next(err);
  }
};
