const { z } = require('zod');

exports.createBankSchema = z.object({
  body: z.object({
    bank_name: z.string().min(2).max(80),
    city: z.string().min(2).max(40),
    address: z.string().min(5).max(120),
    phone: z.string().min(10).max(15),
  })
});

exports.updateBankSchema = z.object({
  body: z.object({
    bank_name: z.string().min(2).max(80).optional(),
    city: z.string().min(2).max(40).optional(),
    address: z.string().min(5).max(120).optional(),
    phone: z.string().min(10).max(15).optional(),
  }),
  params: z.object({
    id: z.string().regex(/^\d+$/)
  })
});

exports.updateStockSchema = z.object({
  body: z.object({
    blood_group: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
    units_available: z.number().int().min(0)
  }),
  params: z.object({
    bankId: z.string().regex(/^\d+$/)
  })
});