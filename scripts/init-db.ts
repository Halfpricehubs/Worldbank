import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL is required');

const sql = "CREATE TABLE IF NOT EXISTS \"user\" (\n  \"id\" varchar(36) PRIMARY KEY,\n  \"name\" varchar(255),\n  \"email\" varchar(255) NOT NULL UNIQUE,\n  \"email_verified\" boolean DEFAULT false,\n  \"image\" text,\n  \"is_admin\" boolean DEFAULT false,\n  \"created_at\" timestamp DEFAULT now(),\n  \"updated_at\" timestamp DEFAULT now()\n);\n\nCREATE TABLE IF NOT EXISTS \"session\" (\n  \"id\" varchar(36) PRIMARY KEY,\n  \"expires_at\" timestamp NOT NULL,\n  \"token\" varchar(255) NOT NULL UNIQUE,\n  \"ip_address\" varchar(45),\n  \"user_agent\" text,\n  \"user_id\" varchar(36) NOT NULL REFERENCES \"user\"(\"id\") ON DELETE CASCADE,\n  \"created_at\" timestamp DEFAULT now(),\n  \"updated_at\" timestamp DEFAULT now()\n);\n\nCREATE TABLE IF NOT EXISTS \"account\" (\n  \"id\" varchar(36) PRIMARY KEY,\n  \"account_id\" varchar(255) NOT NULL,\n  \"provider_id\" varchar(255) NOT NULL,\n  \"user_id\" varchar(36) NOT NULL REFERENCES \"user\"(\"id\") ON DELETE CASCADE,\n  \"access_token\" text,\n  \"refresh_token\" text,\n  \"id_token\" text,\n  \"access_token_expires_at\" timestamp,\n  \"refresh_token_expires_at\" timestamp,\n  \"scope\" text,\n  \"password\" varchar(255),\n  \"created_at\" timestamp DEFAULT now(),\n  \"updated_at\" timestamp DEFAULT now()\n);\n\nCREATE TABLE IF NOT EXISTS \"verification\" (\n  \"id\" varchar(36) PRIMARY KEY,\n  \"identifier\" varchar(255) NOT NULL,\n  \"value\" varchar(255) NOT NULL,\n  \"expires_at\" timestamp NOT NULL,\n  \"created_at\" timestamp DEFAULT now(),\n  \"updated_at\" timestamp DEFAULT now()\n);\n\nCREATE TABLE IF NOT EXISTS \"applications\" (\n  \"id\" serial PRIMARY KEY,\n  \"application_id\" varchar(64) NOT NULL UNIQUE,\n  \"first_name\" varchar(255) NOT NULL,\n  \"last_name\" varchar(255) NOT NULL,\n  \"email\" varchar(255) NOT NULL,\n  \"phone\" varchar(32),\n  \"account_type\" varchar(64) NOT NULL,\n  \"status\" varchar(32) NOT NULL DEFAULT 'pending',\n  \"customer_id\" varchar(36),\n  \"created_at\" timestamp DEFAULT now(),\n  \"updated_at\" timestamp DEFAULT now()\n);\n\nCREATE TABLE IF NOT EXISTS \"customers\" (\n  \"id\" varchar(36) PRIMARY KEY,\n  \"first_name\" varchar(255) NOT NULL,\n  \"last_name\" varchar(255) NOT NULL,\n  \"email\" varchar(255) NOT NULL UNIQUE,\n  \"member_since\" varchar(16) NOT NULL,\n  \"created_at\" timestamp DEFAULT now()\n);\n\nCREATE TABLE IF NOT EXISTS \"bank_accounts\" (\n  \"id\" varchar(36) PRIMARY KEY,\n  \"customer_id\" varchar(36) NOT NULL REFERENCES \"customers\"(\"id\") ON DELETE CASCADE,\n  \"type\" varchar(32) NOT NULL,\n  \"label\" varchar(255) NOT NULL,\n  \"account_number\" varchar(32) NOT NULL,\n  \"currency\" varchar(8) NOT NULL DEFAULT 'USD',\n  \"balance\" numeric(15,2) NOT NULL DEFAULT '0.00',\n  \"available_balance\" numeric(15,2) NOT NULL DEFAULT '0.00',\n  \"interest_rate\" numeric(5,2),\n  \"transfer_restricted\" boolean DEFAULT false,\n  \"restriction_message\" varchar(512),\n  \"bills_restricted\" boolean DEFAULT false,\n  \"bills_restriction_message\" varchar(512),\n  \"created_at\" timestamp DEFAULT now()\n);\n\nCREATE TABLE IF NOT EXISTS \"transactions\" (\n  \"id\" serial PRIMARY KEY,\n  \"txn_id\" varchar(64) NOT NULL UNIQUE,\n  \"account_id\" varchar(36) NOT NULL REFERENCES \"bank_accounts\"(\"id\") ON DELETE CASCADE,\n  \"date\" varchar(16) NOT NULL,\n  \"description\" varchar(512) NOT NULL,\n  \"amount\" numeric(15,2) NOT NULL,\n  \"currency\" varchar(8) NOT NULL DEFAULT 'USD',\n  \"category\" varchar(64) NOT NULL,\n  \"created_at\" timestamp DEFAULT now()\n);\n\nCREATE TABLE IF NOT EXISTS \"contact_messages\" (\n  \"id\" serial PRIMARY KEY,\n  \"name\" varchar(255) NOT NULL,\n  \"email\" varchar(255) NOT NULL,\n  \"subject\" varchar(512),\n  \"message\" text NOT NULL,\n  \"read\" boolean DEFAULT false,\n  \"created_at\" timestamp DEFAULT now()\n);\n\nCREATE TABLE IF NOT EXISTS \"admin_messages\" (\n  \"id\" serial PRIMARY KEY,\n  \"customer_id\" varchar(36) NOT NULL REFERENCES \"customers\"(\"id\") ON DELETE CASCADE,\n  \"subject\" varchar(512) NOT NULL,\n  \"body\" text NOT NULL,\n  \"read\" boolean DEFAULT false,\n  \"created_at\" timestamp DEFAULT now()\n);\n"

const transferRequestsSql = `
CREATE TABLE IF NOT EXISTS transfer_requests (
  id varchar(36) PRIMARY KEY,
  customer_id varchar(36) NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  from_account_id varchar(36) NOT NULL REFERENCES bank_accounts(id) ON DELETE CASCADE,
  to_account_id varchar(36) REFERENCES bank_accounts(id) ON DELETE SET NULL,
  type varchar(16) NOT NULL,
  recipient_name varchar(255),
  bank_name varchar(255),
  account_number varchar(64),
  routing_or_iban varchar(64),
  amount numeric(15,2) NOT NULL,
  currency varchar(8) NOT NULL,
  memo varchar(512),
  status varchar(16) NOT NULL DEFAULT 'pending',
  admin_message text,
  reviewed_by varchar(36),
  created_at timestamp DEFAULT now(),
  reviewed_at timestamp
);
CREATE INDEX IF NOT EXISTS transfer_requests_status_created_idx ON transfer_requests(status, created_at DESC);
`;

const pool = new Pool({
  connectionString,
  ssl: connectionString.includes('localhost') ? undefined : { rejectUnauthorized: false },
});

const client = await pool.connect();
try {
  await client.query('BEGIN');
  await client.query(sql);
  await client.query(transferRequestsSql);
  await client.query('COMMIT');
  console.log('PostgreSQL schema initialized successfully.');
} catch (error) {
  await client.query('ROLLBACK');
  console.error('PostgreSQL schema initialization failed:', error);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
