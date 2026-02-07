const { z } = require('zod');

/**
 * Create validation middleware from Zod schema
 */
function validate(schema) {
  return (req, res, next) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: 'Validation failed',
          errors: error.errors.reduce((acc, err) => {
            acc[err.path.join('.')] = err.message;
            return acc;
          }, {}),
        });
      }
      next(error);
    }
  };
}

// Validation schemas
const schemas = {
  login: z.object({
    email: z.string().email().max(255),
    password: z.string().min(1).max(128),
  }),

  booking: z.object({
    checkIn: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid date'),
    checkOut: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid date'),
    guests: z.number().int().min(1).max(10),
    fullName: z.string().min(2).max(100).trim(),
    email: z.string().email().max(255).trim(),
    phone: z.string().min(10).max(20).trim(),
    message: z.string().max(1000).optional(),
  }),

  roomUpdate: z.object({
    title: z.string().min(1).max(100),
    description: z.string().min(1).max(2000),
    pricePerNight: z.number().min(1),
    amenities: z.array(z.string().max(100)),
    rules: z.string().max(2000),
    locationText: z.string().max(500),
  }),

  statusUpdate: z.object({
    status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']),
    adminNote: z.string().max(500).optional(),
  }),

  blockedDate: z.object({
    startDate: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid date'),
    endDate: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid date'),
    reason: z.string().max(200).optional(),
  }),

  createUser: z.object({
    email: z.string().email().max(255),
    password: z.string().min(8).max(128),
    role: z.enum(['ADMIN', 'STAFF']),
  }),
};

module.exports = { validate, schemas };
