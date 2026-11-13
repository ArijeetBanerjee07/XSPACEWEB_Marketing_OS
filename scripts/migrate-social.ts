import { prisma } from "../src/lib/prisma";

async function main() {
  console.log("Applying Social Publishing models DDL to PostgreSQL...");

  const queries = [
    `CREATE TABLE IF NOT EXISTS social_accounts (
      id VARCHAR(64) PRIMARY KEY,
      "workspaceId" VARCHAR(64) NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
      provider VARCHAR(50) NOT NULL,
      "providerAccountId" VARCHAR(255) NOT NULL,
      name VARCHAR(255) NOT NULL,
      handle VARCHAR(255),
      "avatarUrl" TEXT,
      "accessToken" TEXT,
      "refreshToken" TEXT,
      "tokenExpiresAt" TIMESTAMPTZ,
      status VARCHAR(50) DEFAULT 'ACTIVE' NOT NULL,
      settings JSONB,
      "createdAt" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
      "updatedAt" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
      CONSTRAINT "social_accounts_workspaceId_provider_providerAccountId_key" UNIQUE ("workspaceId", provider, "providerAccountId")
    );`,
    `CREATE INDEX IF NOT EXISTS "social_accounts_workspaceId_idx" ON social_accounts("workspaceId");`,
    `CREATE INDEX IF NOT EXISTS "social_accounts_workspaceId_provider_idx" ON social_accounts("workspaceId", provider);`,
    `CREATE INDEX IF NOT EXISTS "social_accounts_workspaceId_status_idx" ON social_accounts("workspaceId", status);`,

    `CREATE TABLE IF NOT EXISTS social_posts (
      id VARCHAR(64) PRIMARY KEY,
      "workspaceId" VARCHAR(64) NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
      "userId" VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
      title VARCHAR(255),
      content TEXT NOT NULL,
      "mediaUrls" TEXT[] DEFAULT ARRAY[]::TEXT[] NOT NULL,
      status VARCHAR(50) DEFAULT 'DRAFT' NOT NULL,
      "scheduledAt" TIMESTAMPTZ,
      "publishedAt" TIMESTAMPTZ,
      "requiresApproval" BOOLEAN DEFAULT FALSE NOT NULL,
      "approvedByUserId" VARCHAR(64),
      "approvedAt" TIMESTAMPTZ,
      "rejectionReason" TEXT,
      "createdAt" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
      "updatedAt" TIMESTAMPTZ DEFAULT NOW() NOT NULL
    );`,
    `CREATE INDEX IF NOT EXISTS "social_posts_workspaceId_idx" ON social_posts("workspaceId");`,
    `CREATE INDEX IF NOT EXISTS "social_posts_workspaceId_status_idx" ON social_posts("workspaceId", status);`,
    `CREATE INDEX IF NOT EXISTS "social_posts_workspaceId_scheduledAt_idx" ON social_posts("workspaceId", "scheduledAt");`,
    `CREATE INDEX IF NOT EXISTS "social_posts_workspaceId_createdAt_idx" ON social_posts("workspaceId", "createdAt");`,

    `CREATE TABLE IF NOT EXISTS social_post_targets (
      id VARCHAR(64) PRIMARY KEY,
      "postId" VARCHAR(64) NOT NULL REFERENCES social_posts(id) ON DELETE CASCADE,
      "accountId" VARCHAR(64) NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
      "customContent" TEXT,
      "customMediaUrls" TEXT[] DEFAULT ARRAY[]::TEXT[] NOT NULL,
      status VARCHAR(50) DEFAULT 'PENDING' NOT NULL,
      "providerPostId" VARCHAR(255),
      "providerUrl" TEXT,
      "errorMessage" TEXT,
      "publishedAt" TIMESTAMPTZ,
      impressions INTEGER DEFAULT 0 NOT NULL,
      likes INTEGER DEFAULT 0 NOT NULL,
      comments INTEGER DEFAULT 0 NOT NULL,
      shares INTEGER DEFAULT 0 NOT NULL,
      clicks INTEGER DEFAULT 0 NOT NULL,
      "createdAt" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
      "updatedAt" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
      CONSTRAINT "social_post_targets_postId_accountId_key" UNIQUE ("postId", "accountId")
    );`,
    `CREATE INDEX IF NOT EXISTS "social_post_targets_postId_idx" ON social_post_targets("postId");`,
    `CREATE INDEX IF NOT EXISTS "social_post_targets_accountId_idx" ON social_post_targets("accountId");`,
    `CREATE INDEX IF NOT EXISTS "social_post_targets_status_idx" ON social_post_targets(status);`
  ];

  for (const query of queries) {
    await prisma.$executeRawUnsafe(query);
  }

  console.log("Successfully created all Social Publishing tables and indexes in PostgreSQL!");
  const accCount = await prisma.socialAccount.count();
  const postCount = await prisma.socialPost.count();
  console.log(`Verification: socialAccounts: ${accCount}, socialPosts: ${postCount}`);
}

main()
  .catch((e) => {
    console.error("Social migration failed:", e);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
