const { z } = require('zod');

const bloodGroupEnum = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

exports.updateDonorSchema = z.object({
  body: z.object({
    blood_group: z.enum(bloodGroupEnum).optional(),
    age: z.number().int().min(18).max(65).optional(),
    gender: z.string().min(1).max(10).optional(),
    availability: z.enum(['Available', 'Unavailable']).optional(),
    phone: z.string().min(10).max(15).optional(),
    city: z.string().min(2).max(40).optional(),
  })
});

exports.searchDonorsSchema = z.object({
  query: z.object({
    blood_group: z.enum(bloodGroupEnum).optional(),
    city: z.string().max(40).optional(),
  })
});