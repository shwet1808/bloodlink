const { z } = require('zod');

const bloodGroupEnum = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

exports.registerSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(50),
    email: z.string().email().max(80),
    password: z.string().min(8).max(100),
    phone: z.string().min(10).max(15),
    city: z.string().min(2).max(40),
    role: z.enum(['donor', 'requester']),
    blood_group: z.enum(bloodGroupEnum).optional(),
    age: z.number().int().min(18).max(65).optional(),
    gender: z.string().min(1).max(10).optional(),
  }).refine(data => {
    if (data.role === 'donor') {
      return data.blood_group && data.age && data.gender;
    }
    return true;
  }, { message: 'Donor requires blood_group, age, and gender', path: ['role'] })
});

exports.loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1)
  })
});