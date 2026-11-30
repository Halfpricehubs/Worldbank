import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { contactMessages } from '../../db/schema.js';

export default async function handler(req: Request, res: Response) {
  const { name, email, subject, message } = req.body as {
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
  };

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email and message are required.' });
  }

  await db.insert(contactMessages).values({
    name,
    email,
    subject: subject ?? null,
    message,
    read: false,
  });

  res.status(201).json({ ok: true, message: 'Your message has been received. We will get back to you shortly.' });
}
