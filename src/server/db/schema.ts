import {
  pgTable,
  serial,
  varchar,
  text,
  boolean,
  timestamp,
  decimal,
} from 'drizzle-orm/pg-core';

// ─── BetterAuth tables ────────────────────────────────────────────────────────

export const user = pgTable('user', {
  id: varchar('id', { length: 36 }).primaryKey(),
  name: varchar('name', { length: 255 }),
  email: varchar('email', { length: 255 }).notNull().unique(),
  emailVerified: boolean('email_verified').default(false),
  image: text('image'),
  isAdmin: boolean('is_admin').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const session = pgTable('session', {
  id: varchar('id', { length: 36 }).primaryKey(),
  expiresAt: timestamp('expires_at').notNull(),
  token: varchar('token', { length: 255 }).notNull().unique(),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const account = pgTable('account', {
  id: varchar('id', { length: 36 }).primaryKey(),
  accountId: varchar('account_id', { length: 255 }).notNull(),
  providerId: varchar('provider_id', { length: 255 }).notNull(),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: varchar('password', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const verification = pgTable('verification', {
  id: varchar('id', { length: 36 }).primaryKey(),
  identifier: varchar('identifier', { length: 255 }).notNull(),
  value: varchar('value', { length: 255 }).notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// ─── Banking tables ───────────────────────────────────────────────────────────

/**
 * Applications submitted via /open-account.
 * Admin reviews these and then provisions a login + bank accounts.
 */
export const applications = pgTable('applications', {
  id: serial('id').primaryKey(),
  applicationId: varchar('application_id', { length: 64 }).notNull().unique(),
  firstName: varchar('first_name', { length: 255 }).notNull(),
  lastName: varchar('last_name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 32 }),
  accountType: varchar('account_type', { length: 64 }).notNull(),
  status: varchar('status', { length: 32 }).notNull().default('pending'), // pending | approved | rejected
  // Set when admin provisions the customer login
  customerId: varchar('customer_id', { length: 36 }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

/**
 * Customer banking profile — linked 1:1 to a BetterAuth user.
 */
export const customers = pgTable('customers', {
  id: varchar('id', { length: 36 }).primaryKey(), // same as user.id
  firstName: varchar('first_name', { length: 255 }).notNull(),
  lastName: varchar('last_name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  memberSince: varchar('member_since', { length: 16 }).notNull(), // YYYY-MM-DD
  createdAt: timestamp('created_at').defaultNow(),
});

/**
 * Bank accounts owned by a customer.
 */
export const bankAccounts = pgTable('bank_accounts', {
  id: varchar('id', { length: 36 }).primaryKey(),
  customerId: varchar('customer_id', { length: 36 })
    .notNull()
    .references(() => customers.id, { onDelete: 'cascade' }),
  type: varchar('type', { length: 32 }).notNull(), // checking | savings
  label: varchar('label', { length: 255 }).notNull(),
  accountNumber: varchar('account_number', { length: 32 }).notNull(), // masked e.g. ****4821
  currency: varchar('currency', { length: 8 }).notNull().default('USD'), // USD | EUR
  balance: decimal('balance', { precision: 15, scale: 2 }).notNull().default('0.00'),
  availableBalance: decimal('available_balance', { precision: 15, scale: 2 }).notNull().default('0.00'),
  interestRate: decimal('interest_rate', { precision: 5, scale: 2 }),
  transferRestricted: boolean('transfer_restricted').default(false),
  restrictionMessage: varchar('restriction_message', { length: 512 }),
  billsRestricted: boolean('bills_restricted').default(false),
  billsRestrictionMessage: varchar('bills_restriction_message', { length: 512 }),
  createdAt: timestamp('created_at').defaultNow(),
});

/**
 * Transaction history for bank accounts.
 */
export const transactions = pgTable('transactions', {
  id: serial('id').primaryKey(),
  txnId: varchar('txn_id', { length: 64 }).notNull().unique(),
  accountId: varchar('account_id', { length: 36 })
    .notNull()
    .references(() => bankAccounts.id, { onDelete: 'cascade' }),
  date: varchar('date', { length: 16 }).notNull(), // YYYY-MM-DD
  description: varchar('description', { length: 512 }).notNull(),
  amount: decimal('amount', { precision: 15, scale: 2 }).notNull(), // negative = debit
  currency: varchar('currency', { length: 8 }).notNull().default('USD'), // USD | EUR
  category: varchar('category', { length: 64 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

/**
 * Contact form submissions.
 */
export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  subject: varchar('subject', { length: 512 }),
  message: text('message').notNull(),
  read: boolean('read').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

/**
 * Admin-to-customer in-app messages.
 */

/**
 * Customer-submitted transfers awaiting an administrator's decision.
 * Approval of an external request is an administrative approval only; it does
 * not represent settlement through a wire/ACH network.
 */
export const transferRequests = pgTable('transfer_requests', {
  id: varchar('id', { length: 36 }).primaryKey(),
  customerId: varchar('customer_id', { length: 36 }).notNull().references(() => customers.id, { onDelete: 'cascade' }),
  fromAccountId: varchar('from_account_id', { length: 36 }).notNull().references(() => bankAccounts.id, { onDelete: 'cascade' }),
  toAccountId: varchar('to_account_id', { length: 36 }).references(() => bankAccounts.id, { onDelete: 'set null' }),
  type: varchar('type', { length: 16 }).notNull(), // internal | external
  recipientName: varchar('recipient_name', { length: 255 }),
  bankName: varchar('bank_name', { length: 255 }),
  accountNumber: varchar('account_number', { length: 64 }),
  routingOrIban: varchar('routing_or_iban', { length: 64 }),
  amount: decimal('amount', { precision: 15, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 8 }).notNull(),
  memo: varchar('memo', { length: 512 }),
  status: varchar('status', { length: 16 }).notNull().default('pending'), // pending | approved | declined
  adminMessage: text('admin_message'),
  reviewedBy: varchar('reviewed_by', { length: 36 }),
  createdAt: timestamp('created_at').defaultNow(),
  reviewedAt: timestamp('reviewed_at'),
});

export const adminMessages = pgTable('admin_messages', {
  id: serial('id').primaryKey(),
  customerId: varchar('customer_id', { length: 36 })
    .notNull()
    .references(() => customers.id, { onDelete: 'cascade' }),
  subject: varchar('subject', { length: 512 }).notNull(),
  body: text('body').notNull(),
  read: boolean('read').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});
