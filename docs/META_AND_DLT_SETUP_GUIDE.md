# Complete Step-by-Step Guide: Meta Cloud APIs & DLT Registration

This document provides exact, minimal, step-by-step instructions for:
1. **Meta Cloud APIs**: Setting up WhatsApp Business Cloud API, Facebook Pages, and Instagram Publishing for multi-tenant SaaS.
2. **DLT Registration**: Legally registering and activating commercial/transactional SMS in India to eliminate the 7-message limit.

---

## PART 1: Meta Cloud APIs (WhatsApp, Facebook & Instagram)

### Step 1: Create a Meta Developer Account & Business App
1. Go to [developers.facebook.com](https://developers.facebook.com) and log in with your primary Facebook account.
2. Click **My Apps** (top right) → **Create App**.
3. When asked for App Type, select **Business** (or **Other** → **Business**).
4. Enter your App Details:
   - **App Name**: `XSPACEWEB Marketing OS` (or your company name).
   - **App Contact Email**: Your official email.
   - **Business Account**: Select your Meta Business Portfolio / Business Manager account (`business.facebook.com`).
5. Click **Create App**.

---

### Step 2: Configure WhatsApp Business Cloud API

#### 2.1 Add WhatsApp to your App
1. On your App Dashboard, scroll down to **Add products to your app**.
2. Find **WhatsApp** and click **Set Up**.
3. In the left navigation, go to **WhatsApp** → **API Setup**.
4. Meta automatically assigns you:
   - A **Test Phone Number**
   - A **Phone Number ID** (copy this)
   - A **WhatsApp Business Account ID (WABA ID)** (copy this)
   - A **Temporary Access Token** (valid 24 hours, used for immediate testing)

#### 2.2 Get a Permanent Production Access Token (System User)
1. Go to [business.facebook.com/settings](https://business.facebook.com/settings) (Meta Business Settings).
2. Under **Users**, click **System Users** → **Add**.
3. Name it `Marketing-OS-Engine`, set role to **Admin**, and click **Create System User**.
4. Click **Add Assets**:
   - Under **Apps**, select your app (`XSPACEWEB Marketing OS`) → grant **Full Control**.
   - Under **WhatsApp Accounts**, select your WABA account → grant **Full Control**.
5. Click **Generate New Token**:
   - Select your app.
   - Token expiration: **Never**.
   - Check the following permissions:
     - `whatsapp_business_management`
     - `whatsapp_business_messaging`
   - Click **Generate Token** and copy the resulting string. This is your permanent server token.

#### 2.3 Set Up Webhooks (for message status & replies)
1. In the Developer Portal, go to **WhatsApp** → **Configuration**.
2. Under **Webhook**, click **Edit**:
   - **Callback URL**: `https://yourdomain.com/api/webhooks/whatsapp`
   - **Verify Token**: Choose any secure random string (e.g. `xspaceweb_wa_secret_2026`).
3. Under **Webhook Fields**, click **Manage** and subscribe to:
   - `messages` (for incoming chats to Unified Inbox)
   - `message_template_status_update` (for template approvals)

---

### Step 3: Configure Facebook & Instagram Publishing (OAuth Embedded Login)

#### 3.1 Add Facebook Login for Business
1. Under **Add products to your app**, find **Facebook Login for Business** and click **Set Up**.
2. Go to **Settings** under Facebook Login for Business.
3. Under **Valid OAuth Redirect URIs**, enter:
   - `http://localhost:3000/api/dashboard/social/callback/meta` (for local development)
   - `https://yourdomain.com/api/dashboard/social/callback/meta` (for production)
4. Save Changes.

#### 3.2 Required Permissions
To allow any client to log in and publish to their Facebook Pages and Instagram Business accounts, your app uses the following permission scopes during the OAuth connect popup:
- `pages_show_list` (lists all Facebook Pages the customer manages)
- `pages_read_engagement` (fetches post likes, comments, and engagement)
- `pages_manage_posts` (publishes scheduled posts, images, and videos to Pages)
- `instagram_basic` (identifies linked Instagram Business accounts)
- `instagram_content_publish` (publishes photos, carousels, and reels to Instagram)

#### 3.3 Retrieve App ID and App Secret
1. In the left sidebar, go to **App Settings** → **Basic**.
2. Copy your **App ID**.
3. Under **App Secret**, click **Show** and copy your secret key.

---

### Step 4: Environment Variables Checklist for Meta

Add the following to your `.env.local` file:

```env
# Meta Developer App Credentials (for Social OAuth: Facebook & Instagram)
META_APP_ID="your_meta_app_id_here"
META_APP_SECRET="your_meta_app_secret_here"
NEXT_PUBLIC_META_REDIRECT_URI="http://localhost:3000/api/dashboard/social/callback/meta"

# WhatsApp Business Cloud API Credentials
WHATSAPP_PHONE_NUMBER_ID="your_whatsapp_phone_number_id"
WHATSAPP_WABA_ID="your_whatsapp_business_account_id"
WHATSAPP_ACCESS_TOKEN="your_permanent_system_user_access_token"
WHATSAPP_WEBHOOK_VERIFY_TOKEN="xspaceweb_wa_secret_2026"
```

---

## PART 2: DLT (Distributed Ledger Technology) Registration in India for SMS

### Why DLT is Required
Under TRAI regulations, Indian telecom operators block any commercial SMS sent without a registered **Principal Entity ID**, **Sender Header**, and **Content Template ID**. Fast2SMS Route `q` (Quick SMS) is only a temporary test route with a 7-10 message cap. DLT gives you unlimited, legally compliant sending at high throughput.

### Step 1: Register on an Indian Telecom DLT Portal
All Indian telecom DLT portals operate on the same unified blockchain. You only need to register on **one** portal:
* **Recommended**: [Jio DLT (TrueConnect)](https://trueconnect.jio.com) (Fastest approval turnaround: 24–48 hours)
* Alternatives: [VilPower (Vodafone Idea)](https://www.vilpower.in) or [Airtel DLT](https://www.airtel.in/business/commercial-communication).

#### Documents Needed for Entity Registration:
1. Business PAN Card (Company / LLP / Proprietorship).
2. GST Certificate / Certificate of Incorporation / Shop Act License.
3. Identity & Address Proof of Authorized Signatory (Aadhaar / Passport / Voter ID).
4. Letter of Authorization on Company Letterhead (authorizing the applicant to manage DLT).

#### Registration Steps:
1. Visit `https://trueconnect.jio.com` and click **Register**.
2. Select **Principal Entity (Enterprise)**.
3. Choose **New Registration** (if you have never registered before).
4. Fill in company details, upload the PAN, GST, and authorization letter.
5. Pay the telecom one-time registration fee (~₹5,900 including GST).
6. Within 24–48 hours, you will receive your **Principal Entity ID (PE ID)** (a 19-digit number, e.g. `1701158000000012345`).

---

### Step 2: Register your Header (Sender ID)
The Header is the 6-character sender title that appears on the user's phone.

1. Log into your Jio DLT portal.
2. Navigate to **Header SMS** → **Header SMS Registration**.
3. Select Header Type:
   - **Service Implicit / Service Explicit**: For transactional messages, OTPs, booking confirmations, account alerts. Must be **6 alphabetic characters** matching your brand (e.g. `XSPACE`, `NEXARC`).
   - **Promotional**: For marketing offers and discounts. Must be **6 numeric digits** categorized by industry code (e.g. `782345`).
4. Enter Header Name and brief justification (e.g., "XSPACE represents our trademarked company name XSPACEWEB").
5. Submit for approval (takes 12–24 hours).

---

### Step 3: Register Content Templates (Crucial!)
Every single message body must be pre-approved on the DLT portal before sending.

1. Navigate to **Template** → **Content Template Registration**.
2. Select Template Type: **Service (Implicit/Explicit)** or **Promotional**.
3. Link your approved 6-character Header (e.g. `XSPACE`).
4. Enter the Template Name (e.g. `welcome_user` or `campaign_alert`).
5. Draft the message text using `{#var#}` for any dynamic variables:
   - **Valid Format**:
     ```text
     Hello {#var#}, your order #{#var#} is confirmed. Thank you for choosing XSPACE.
     ```
   - **Important**: Do not use `{1}` or `{{name}}`; Indian DLT strictly enforces `{#var#}` syntax.
6. Submit for approval (takes 24–48 hours).
7. Once approved, the telecom generates a **DLT Template ID** (e.g. `1207161000000089765`).

---

### Step 4: Link your DLT Credentials to Fast2SMS
Once Jio DLT approves your Entity, Header, and Templates:
1. Log into [fast2sms.com](https://www.fast2sms.com).
2. Go to **DLT SMS** section in the Fast2SMS dashboard.
3. Submit your **Entity ID (PE ID)**.
4. Add your approved **Sender ID / Header** (e.g. `XSPACE`).
5. Add your approved **DLT Template ID** and matching message text.
6. Once Fast2SMS verifies the DLT sync (usually within 1–2 hours):
   - All dispatches switch from testing Route `q` to live Route `dlt`.
   - The 7-message limit is completely eliminated.
   - Delivery rates increase to 99%+ with instant delivery across Indian networks (including DND numbers for Service/Transactional routes).

---

## PART 3: Production Go-Live Checklist for Public SaaS Users

While your Meta App (`xspacewebmarketingos`) is **In development**, only App Admins/Developers/Testers can log in and test. Before opening NexaReach to public paying customers, enable these exact sections in Meta:

### 1. Meta App Review & Live Mode (Required for Any Public User to Connect)
1. **Business Verification**: Verify your company in [Meta Business Manager](https://business.facebook.com/settings/info) (upload incorporation/GST/domain verification).
2. **App Details**: In Meta App → **App Settings → Basic**, set your production **Privacy Policy URL**, **Terms of Service URL**, **User Data Deletion URL**, and App Icon.
3. **App Review (Advanced Access)**: Under **Use cases / App Review**, submit screencasts demonstrating how NexaReach uses:
   - **Facebook & Instagram**: `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`.
   - **WhatsApp**: `whatsapp_business_management`, `whatsapp_business_messaging`, `business_management`.
4. **Switch to Live Mode**: Click **Publish** in the Meta App Dashboard to switch from *In development* to *Live*.

### 2. Enable WhatsApp Tech Provider Embedded Signup (For 1-Click Customer Onboarding)
1. In Meta App Dashboard → **Use cases → Connect on WhatsApp → Become Tech Provider**, complete Tech Provider onboarding.
2. Under **Facebook Login for Business → Settings → Client OAuth settings**, enable **Login with JavaScript SDK** and add your HTTPS production domain to **Allowed Domains for the JavaScript SDK** and **Valid OAuth Redirect URIs**.
3. Create a **Configuration** under **Facebook Login for Business → Configurations** with `whatsapp_business_management`, `whatsapp_business_messaging`, and `business_management`, and add to production env:
   ```env
   NEXT_PUBLIC_WHATSAPP_EMBEDDED_CONFIG_ID="your_config_id_here"
   ```

### 3. Production Redirect URIs & Webhooks (HTTPS)
Update OAuth Redirect URIs and Webhooks from `localhost` to your HTTPS production domain:
- Meta Social OAuth Redirect: `https://yourdomain.com/api/dashboard/social/callback/meta`
- Meta WhatsApp OAuth Redirect: `https://yourdomain.com/api/dashboard/whatsapp/callback`
- WhatsApp Webhook Callback: `https://yourdomain.com/api/webhooks/whatsapp` (subscribe to `messages` and `message_template_status_update`)
- LinkedIn OAuth Redirect: `https://yourdomain.com/api/dashboard/social/callback/linkedin`
- X (Twitter) OAuth Redirect: `https://yourdomain.com/api/dashboard/social/callback/twitter`

