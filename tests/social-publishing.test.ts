import assert from "node:assert";
import { prisma } from "../src/lib/prisma";
import { SocialAdapterRegistry } from "../src/lib/social/adapters";
import { encryptToken, decryptToken } from "../src/lib/crypto";

async function runTest() {
  console.log("=== Testing Multi-Tenant Social Publishing Integration ===");

  // 1. Ensure workspace exists
  const workspace = await prisma.workspace.findFirst();
  assert(workspace, "Expected at least one workspace in database");
  console.log(`Using Workspace: ${workspace.name} (${workspace.id})`);

  // 2. Test network rule validation
  const igMissingMedia = SocialAdapterRegistry.validate("INSTAGRAM", "Hello IG!", []);
  assert.strictEqual(igMissingMedia.valid, false, "Instagram must require media");

  const xTooLong = SocialAdapterRegistry.validate("TWITTER", "a".repeat(300), []);
  assert.strictEqual(xTooLong.valid, false, "X must reject posts over 280 chars");

  const fbValid = SocialAdapterRegistry.validate("FACEBOOK", "Live Meta update!", []);
  assert.strictEqual(fbValid.valid, true, "Facebook text post should validate");
  console.log("  PASS: Network validation rules enforced");

  // 3. Test OAuth token enforcement (must NOT return fake simulated URLs when unauthorized)
  const unauthResult = await SocialAdapterRegistry.publish({
    content: "Should not publish without OAuth token",
    mediaUrls: [],
    account: {
      id: "unauth-acc-1",
      providerAccountId: "fb_page_123",
      provider: "FACEBOOK",
      name: "Unlinked Page",
      accessToken: null,
    },
  });
  assert.strictEqual(unauthResult.success, false, "Publishing without OAuth token must fail");
  assert(
    unauthResult.error?.includes("OAuth"),
    "Error must instruct user to authorize via OAuth"
  );
  console.log("  PASS: OAuth authorization strictly enforced (no fake simulator success)");

  // 4. Test encrypted token roundtrip on SocialAccount
  const sampleSecret = "EAAG_test_page_token_123456";
  const encrypted = encryptToken(sampleSecret);
  assert(encrypted && encrypted.startsWith("enc_v1:"), "Token must be encrypted");
  assert.strictEqual(decryptToken(encrypted), sampleSecret, "Decrypted token must match");
  console.log("  PASS: AES-256-GCM token encryption roundtrip verified");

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
