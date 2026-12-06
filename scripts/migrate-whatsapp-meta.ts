import { prisma } from "../src/lib/prisma";

async function main() {
  console.log("Applying WhatsApp Meta Cloud API & Consent schema updates...");

  const queries = [
    // Contacts WhatsApp consent columns
    `ALTER TABLE contacts ADD COLUMN IF NOT EXISTS "whatsappConsent" VARCHAR(50) DEFAULT 'PENDING' NOT NULL;`,
    `ALTER TABLE contacts ADD COLUMN IF NOT EXISTS "whatsappConsentSource" VARCHAR(50);`,
    `ALTER TABLE contacts ADD COLUMN IF NOT EXISTS "whatsappConsentTimestamp" TIMESTAMPTZ;`,
    `ALTER TABLE contacts ADD COLUMN IF NOT EXISTS "whatsappOptOutTimestamp" TIMESTAMPTZ;`,

    // WhatsApp Accounts columns
    `ALTER TABLE whatsapp_accounts ADD COLUMN IF NOT EXISTS "wabaId" VARCHAR(100);`,
    `ALTER TABLE whatsapp_accounts ADD COLUMN IF NOT EXISTS "phoneNumberId" VARCHAR(100);`,
    `ALTER TABLE whatsapp_accounts ADD COLUMN IF NOT EXISTS "accessToken" TEXT;`,
    `ALTER TABLE whatsapp_accounts ADD COLUMN IF NOT EXISTS "tokenExpiresAt" TIMESTAMPTZ;`,
    `ALTER TABLE whatsapp_accounts ADD COLUMN IF NOT EXISTS "businessName" VARCHAR(255);`,
    `ALTER TABLE whatsapp_accounts ADD COLUMN IF NOT EXISTS "qualityRating" VARCHAR(50);`,
    `ALTER TABLE whatsapp_accounts ADD COLUMN IF NOT EXISTS "connectionMethod" VARCHAR(50) DEFAULT 'MANUAL' NOT NULL;`,
    `ALTER TABLE whatsapp_accounts ADD COLUMN IF NOT EXISTS "isDefault" BOOLEAN DEFAULT FALSE NOT NULL;`,
    `CREATE INDEX IF NOT EXISTS "whatsapp_accounts_phoneNumberId_idx" ON whatsapp_accounts("phoneNumberId");`,

    // WhatsApp Templates columns
    `ALTER TABLE whatsapp_templates ADD COLUMN IF NOT EXISTS "providerTemplateId" VARCHAR(120);`,
    `ALTER TABLE whatsapp_templates ADD COLUMN IF NOT EXISTS "language" VARCHAR(20) DEFAULT 'en_US' NOT NULL;`,
    `ALTER TABLE whatsapp_templates ADD COLUMN IF NOT EXISTS "headerType" VARCHAR(30) DEFAULT 'NONE';`,
    `ALTER TABLE whatsapp_templates ADD COLUMN IF NOT EXISTS "headerText" TEXT;`,
    `ALTER TABLE whatsapp_templates ADD COLUMN IF NOT EXISTS "headerMediaUrl" TEXT;`,
    `ALTER TABLE whatsapp_templates ADD COLUMN IF NOT EXISTS "footerText" TEXT;`,
    `ALTER TABLE whatsapp_templates ADD COLUMN IF NOT EXISTS "buttons" JSONB;`,
    `ALTER TABLE whatsapp_templates ADD COLUMN IF NOT EXISTS "rejectionReason" TEXT;`,

    // WhatsApp Campaigns columns
    `ALTER TABLE whatsapp_campaigns ADD COLUMN IF NOT EXISTS "mode" VARCHAR(30) DEFAULT 'TEMPLATE' NOT NULL;`,
    `ALTER TABLE whatsapp_campaigns ADD COLUMN IF NOT EXISTS "bodyPreview" TEXT;`,
    `ALTER TABLE whatsapp_campaigns ADD COLUMN IF NOT EXISTS "readCount" INTEGER DEFAULT 0 NOT NULL;`,

    // WhatsApp Messages columns
    `ALTER TABLE whatsapp_messages ADD COLUMN IF NOT EXISTS "contactId" VARCHAR(64);`,
    `ALTER TABLE whatsapp_messages ADD COLUMN IF NOT EXISTS "deliveredAt" TIMESTAMPTZ;`,
    `ALTER TABLE whatsapp_messages ADD COLUMN IF NOT EXISTS "readAt" TIMESTAMPTZ;`,
    `CREATE INDEX IF NOT EXISTS "whatsapp_messages_providerMessageId_idx" ON whatsapp_messages("providerMessageId");`,
  ];

  for (const q of queries) {
    await prisma.$executeRawUnsafe(q);
  }

  console.log("WhatsApp Meta Cloud API database schema migration completed.");
}

main()
  .catch((e) => {
    console.error("Migration failed:", e);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
