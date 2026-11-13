import { prisma } from "../src/lib/prisma";

async function main() {
  const result: any[] = await prisma.$queryRaw`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
    ORDER BY table_name;
  `;
  const tables = result.map((r) => r.table_name);
  console.log("Current tables in PostgreSQL:", tables);

  // Create whatsapp_accounts if missing
  if (!tables.includes("whatsapp_accounts")) {
    console.log("Creating whatsapp_accounts...");
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS whatsapp_accounts (
        id VARCHAR(36) PRIMARY KEY,
        "workspaceId" VARCHAR(36) NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
        "phoneNumber" VARCHAR(50) NOT NULL,
        "senderName" VARCHAR(100),
        provider VARCHAR(50) DEFAULT 'FAST2SMS',
        status VARCHAR(50) DEFAULT 'ACTIVE',
        "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT unique_workspace_phone UNIQUE ("workspaceId", "phoneNumber")
      );
      CREATE INDEX IF NOT EXISTS idx_whatsapp_accounts_ws ON whatsapp_accounts("workspaceId");
    `);
  }

  // Create whatsapp_templates if missing
  if (!tables.includes("whatsapp_templates")) {
    console.log("Creating whatsapp_templates...");
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS whatsapp_templates (
        id VARCHAR(36) PRIMARY KEY,
        "workspaceId" VARCHAR(36) NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
        "accountId" VARCHAR(36) REFERENCES whatsapp_accounts(id) ON DELETE SET NULL,
        name VARCHAR(100) NOT NULL,
        "fast2smsId" INTEGER,
        category VARCHAR(50) DEFAULT 'MARKETING',
        body TEXT NOT NULL,
        "sampleValues" TEXT[] DEFAULT ARRAY[]::TEXT[],
        status VARCHAR(50) DEFAULT 'APPROVED',
        "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT unique_workspace_template_name UNIQUE ("workspaceId", name)
      );
      CREATE INDEX IF NOT EXISTS idx_whatsapp_templates_ws ON whatsapp_templates("workspaceId");
    `);
  }

  // Create whatsapp_campaigns if missing
  if (!tables.includes("whatsapp_campaigns")) {
    console.log("Creating whatsapp_campaigns...");
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS whatsapp_campaigns (
        id VARCHAR(36) PRIMARY KEY,
        "workspaceId" VARCHAR(36) NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
        "accountId" VARCHAR(36) REFERENCES whatsapp_accounts(id) ON DELETE SET NULL,
        "templateId" VARCHAR(36) REFERENCES whatsapp_templates(id) ON DELETE SET NULL,
        name VARCHAR(255) NOT NULL,
        status VARCHAR(50) DEFAULT 'DRAFT',
        "scheduledAt" TIMESTAMP WITH TIME ZONE,
        "sentAt" TIMESTAMP WITH TIME ZONE,
        "totalRecipients" INTEGER DEFAULT 0,
        "sentCount" INTEGER DEFAULT 0,
        "deliveredCount" INTEGER DEFAULT 0,
        "failedCount" INTEGER DEFAULT 0,
        "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_whatsapp_campaigns_ws ON whatsapp_campaigns("workspaceId");
      CREATE INDEX IF NOT EXISTS idx_whatsapp_campaigns_status ON whatsapp_campaigns("workspaceId", status);
    `);
  }

  // Create whatsapp_messages if missing
  if (!tables.includes("whatsapp_messages")) {
    console.log("Creating whatsapp_messages...");
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS whatsapp_messages (
        id VARCHAR(36) PRIMARY KEY,
        "campaignId" VARCHAR(36) NOT NULL REFERENCES whatsapp_campaigns(id) ON DELETE CASCADE,
        phone VARCHAR(50) NOT NULL,
        "contactName" VARCHAR(100),
        variables TEXT[] DEFAULT ARRAY[]::TEXT[],
        status VARCHAR(50) DEFAULT 'PENDING',
        "providerMessageId" VARCHAR(255),
        "errorMessage" TEXT,
        "sentAt" TIMESTAMP WITH TIME ZONE,
        "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_camp ON whatsapp_messages("campaignId");
      CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_status ON whatsapp_messages(status);
    `);
  }

  console.log("✅ All WhatsApp tables verified & created successfully!");
}

main()
  .catch((e) => {
    console.error("Migration error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
