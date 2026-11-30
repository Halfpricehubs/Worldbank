import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { contactMessages } from '../../db/schema.js';

export default async function handler(req: Request, res: Response) {
  const { name, email: rawEmail, subject, message } = req.body as {
    name?: string; email?: string; subject?: string; message?: string;
  };
  const email = rawEmail?.trim().toLowerCase();
  if (!name?.trim() || !email || !message?.trim()) {
    return res.status(400).json({ error: 'Name, valid email and message are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (name.length > 255 || email.length > 255 || (subject?.length ?? 0) > 512 || message.length > 10000) {
    return res.status(400).json({ error: 'One or more fields exceed the allowed length.' });
  }

  await db.insert(contactMessages).values({
    name: name.trim(), email, subject: subject?.trim() || null, message: message.trim(), read: false,
  });
  return res.status(201).json({ ok: true, message: 'Your message has been received. We will get back to you shortly.' });
}
