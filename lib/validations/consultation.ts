import { z } from 'zod';

export const consultationSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  email: z.string().min(1, 'Email is required.').email('Email is invalid.'),
  phone: z.string()
    .min(1, 'Phone number is required.')
    .regex(/^[+0-9\s-()]{7,}$/, 'Phone number is invalid.'),
  projectType: z.string().optional(),
  budget: z.string().optional(),
  message: z.string().min(3, 'Please provide details for your inquiry.'),
});

export type ConsultationFormData = z.infer<typeof consultationSchema>;