import { prisma } from "../src/lib/prisma";
import { SocialAdapterRegistry } from "../src/lib/social/adapters";

async function runTest() {
  console.log("=== Testing Social Publishing Integration ===");

  // 1. Get first workspace
  const workspace = await prisma.workspace.findFirst();
  if (!workspace) {
    console.error("No workspace found in database!");
    process.exit(1);
  }
  console.log(`Using Workspace: ${workspace.name} (${workspace.id})`);

  // 2. Ensure default sandbox accounts exist
  const providers = ["LINKEDIN", "TWITTER", "FACEBOOK", "INSTAGRAM"] as const;
  for (const prov of providers) {
    await prisma.socialAccount.upsert({
      where: {
        workspaceId_provider_providerAccountId: {
          workspaceId: workspace.id,
          provider: prov,
          providerAccountId: `test_${prov.toLowerCase()}_1`,
        },
      },
      update: { status: "ACTIVE" },
      create: {
        workspaceId: workspace.id,
        provider: prov,
        providerAccountId: `test_${prov.toLowerCase()}_1`,
        name: `NexaReach ${prov}`,
        handle: `@nexareach_${prov.toLowerCase()}`,
        avatarUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150",
        status: "ACTIVE",
      },
    });
  }

  const accounts = await prisma.socialAccount.findMany({
    where: { workspaceId: workspace.id },
  });
  console.log(`Connected Social Accounts: ${accounts.length}`);

  // 3. Create a test multi-network post
  const testPost = await prisma.socialPost.create({
    data: {
      workspaceId: workspace.id,
      title: "Announcing NexaReach 2.0 Omnichannel Social Publishing",
      content:
        "Excited to unveil our connected social publishing engine inside NexaReach! One workspace to draft, validate, schedule, and analyze content across LinkedIn, X, Facebook, and Instagram. #MarketingAutomation #GrowthEngine",
      mediaUrls: [
        "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&auto=format&fit=crop&q=80",
      ],
      status: "SCHEDULED",
      scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // tomorrow
      targets: {
        create: accounts.map((acc) => ({
          accountId: acc.id,
          status: "PENDING",
        })),
      },
    },
    include: { targets: { include: { account: true } } },
  });

  console.log(`Created Scheduled Post: ${testPost.id} with ${testPost.targets.length} targets`);

  // 4. Test Publishing one target via Adapter Registry
  const targetToPublish = testPost.targets[0];
  const publishResult = await SocialAdapterRegistry.publish({
    content: testPost.content,
    mediaUrls: testPost.mediaUrls,
    account: {
      id: targetToPublish.account.id,
      provider: targetToPublish.account.provider as any,
      name: targetToPublish.account.name,
      handle: targetToPublish.account.handle,
    },
  });

  console.log("Adapter Publish Result:", publishResult);
  if (!publishResult.success) {
    throw new Error("Adapter failed to publish");
  }

  console.log("=== All Social Publishing Tests Passed! ===");
}

runTest()
  .catch((err) => {
    console.error("Test error:", err);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
