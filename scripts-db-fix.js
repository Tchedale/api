const { Client } = require('pg');

async function main() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS || 'admin',
    database: process.env.DB_NAME || 'tchedale',
  });

  await client.connect();

  const queries = [
    'ALTER TABLE users ADD COLUMN IF NOT EXISTS "passwordResetToken" varchar',
    'ALTER TABLE users ADD COLUMN IF NOT EXISTS "passwordResetTokenExpires" timestamp',
    'ALTER TABLE users ADD COLUMN IF NOT EXISTS "emailVerified" boolean DEFAULT false',
    'ALTER TABLE users ADD COLUMN IF NOT EXISTS "emailVerificationToken" varchar',
    'ALTER TABLE users ADD COLUMN IF NOT EXISTS "emailVerificationTokenExpires" timestamp',
    'ALTER TABLE users ADD COLUMN IF NOT EXISTS "refreshTokenHash" varchar',
    'ALTER TABLE products ADD COLUMN IF NOT EXISTS "images" text',
    `DO $$
     BEGIN
       IF NOT EXISTS (
         SELECT 1
         FROM pg_type t
         JOIN pg_enum e ON t.oid = e.enumtypid
         WHERE t.typname = 'orders_status_enum' AND e.enumlabel = 'CANCELLED'
       ) THEN
         ALTER TYPE "public"."orders_status_enum" ADD VALUE 'CANCELLED';
       END IF;
     END
     $$;`,
  ];

  for (const sql of queries) {
    await client.query(sql);
    console.log('OK');
  }

  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
