const { z } = require('zod');

const bloodGroupEnum = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

exports.createRequestSchema = z.object({
  body: z.object({
    patient_name: z.string().min(2).max(80),
    blood_group: z.enum(bloodGroupEnum),
    units_needed: z.number().int().min(1),
    hospital_name: z.string().min(2).max(100),
    city: z.string().min(2).max(40),
    required_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
  })
});

exports.approveRequestSchema = z.object({
  body: z.object({
    status: z.enum(['Approved', 'Rejected']),
    bank_id: z.number().int().positive().optional()
  }).refine(data => {
    if (data.status === 'Approved') {
      return data.bank_id != null;
    }
    return true;
  }, { message: 'bank_id required for approval', path: ['bank_id'] }),
  params: z.object({
    id: z.string().regex(/^\d+$/)
  })
});

exports.listRequestsSchema = z.object({
  query: z.object({
    status: z.enum(['Pending', 'Approved', 'Rejected']).optional()
  })
});