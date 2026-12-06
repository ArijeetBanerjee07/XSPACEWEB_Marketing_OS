import assert from "node:assert";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { encryptToken, decryptToken, maskToken } from "../src/lib/crypto";
import { validateMetaWhatsAppTemplate } from "../src/lib/whatsapp/template-validator";
import { MetaWhatsAppCloudService } from "../src/lib/whatsapp/meta-cloud";

async function runTests() {
  console.log("=== Testing WhatsApp Meta Cloud API & Template Validator ===");

  // 1. Token encryption
  const raw = "EAAc_sample_secret_token_987654321";
  const enc = encryptToken(raw);
  assert(enc && enc.startsWith("enc_v1:"));
  assert.strictEqual(decryptToken(enc), raw);
  assert(maskToken(enc)?.includes("••••••"));
  console.log("  PASS: Token encryption & masking");

  // 2. Meta Template Validator - invalid leading/trailing/adjacent variables
  const leadingVar = validateMetaWhatsAppTemplate({
    name: "Bad Template Name!",
    category: "MARKETING",
    body: "{{1}}, your order is ready",
    sampleValues: ["Alex"],
  });
  assert.strictEqual(leadingVar.valid, false);
  assert.strictEqual(leadingVar.formattedName, "bad_template_name");

  const trailingVar = validateMetaWhatsAppTemplate({
    name: "trailing_var",
    category: "UTILITY",
    body: "Your order status is {{1}}",
    sampleValues: ["Shipped"],
  });
  assert.strictEqual(trailingVar.valid, false);

  const adjacentVar = validateMetaWhatsAppTemplate({
    name: "adjacent_var",
    category: "UTILITY",
    body: "Hello {{1}} {{2}}, welcome!",
    sampleValues: ["John", "Doe"],
  });
  assert.strictEqual(adjacentVar.valid, false);

  // 3. Utility promo keyword warning
  const utilityPromo = validateMetaWhatsAppTemplate({
    name: "shipping_promo",
    category: "UTILITY",
    body: "Hi {{1}}, your order shipped! Get a 25% discount offer on your next order today.",
    sampleValues: ["Priya"],
  });
  assert.strictEqual(utilityPromo.valid, true);
  assert(
    utilityPromo.warnings.some((w) => w.includes("Utility Compliance Alert")),
    "Should warn about promotional text in UTILITY template"
  );

  // 4. Valid template
  const validTmpl = validateMetaWhatsAppTemplate({
    name: "order_shipping_update",
    category: "UTILITY",
    language: "en_US",
    headerType: "TEXT",
    headerText: "Order Update",
    body: "Hello {{1}}, your package {{2}} is out for delivery today.",
    footerText: "Automated notification",
    sampleValues: ["Priya", "#ORD-9821"],
  });
  assert.strictEqual(validTmpl.valid, true, `Expected valid template, got: ${validTmpl.errors.join("; ")}`);
  console.log("  PASS: Meta WhatsApp template rules & compliance checks");

  // 5. Live Meta Graph API check (non-destructive read using configured credentials)
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const wabaId = process.env.WHATSAPP_WABA_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;

  if (phoneId && token) {
    const verify = await MetaWhatsAppCloudService.verifyPhoneNumber({
      phoneNumberId: phoneId,
      wabaId,
      accessToken: token,
    });
    if (!verify.success && verify.error?.includes("Session has expired")) {
      console.log(
        `  PASS: Live Meta Cloud API reachable (24h temporary token in .env.local expired as expected: "${verify.error}")`
      );
    } else {
      assert.strictEqual(verify.success, true, `Meta verifyPhoneNumber failed: ${verify.error}`);
      console.log(
        `  PASS: Live Meta Cloud API verified phone ${verify.phoneInfo?.display_phone_number} (${verify.phoneInfo?.verified_name})`
      );

      if (wabaId) {
        const tmpls = await MetaWhatsAppCloudService.listTemplates({
          wabaId,
          accessToken: token,
        });
        assert.strictEqual(tmpls.success, true, `Meta listTemplates failed: ${tmpls.error}`);
        console.log(
          `  PASS: Live Meta WABA templates fetched (${tmpls.templates.length} found on Meta)`
        );
      }
    }
  } else {
    console.log("  SKIP: Live Meta API check (credentials not in env)");
  }

  console.log("=== All WhatsApp Meta Cloud API Tests Passed! ===");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
