const { z } = require('zod');

exports.recordDonationSchema = z.object({
  body: z.object({
    donor_id: z.number().int().positive(),
    bank_id: z.number().int().positive(),
    donation_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    units: z.number().int().min(1)
  })
});