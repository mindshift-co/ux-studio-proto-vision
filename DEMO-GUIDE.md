# Demo guide — round 2

App is running at **http://localhost:5173/** — open Dashboard.

Run this top to bottom in **one continuous SPA session**. There's no persistence — a hard refresh wipes the in-memory flow store. That's fine for the live demo; just don't refresh between steps.

---

## 1. Dashboard → full-screen Joule

**Where**: `/` (Dashboard)

**Steps**:
1. Find the Joule hero ("What would you like to create?").
2. Click **"Design a post-purchase follow-up"** chip *(or type and Generate)*.
3. App **navigates to `/joule`** — full viewport, soft purple gradient, no Dashboard visible behind it. Back button top-left.
4. Joule "thinks" for ~3s with three rotating thinking lines.
5. A **proposal card** appears in the conversation.

**Look for**:
- Full-screen (no Dashboard input visible).
- Card title: **Post-Purchase Follow-Up** (proper casing).
- Description, **breakdown by node-kind** (e.g. "3 messages · 1 decision · 1 wait · 1 AI step"), channel badges (Email + SMS + Push — omnichannel by default), audience.
- **Refine** + **Accept & open editor** buttons.

**Test alternates**:
- Click **Refine** → "What would you like to change?", input re-enables, type more, get a new proposal card.
- Click **Back** (top-left) → returns to Dashboard cleanly.
- Click **Accept** → editor opens.

---

## 2. Editor — Send Message panel

**Where**: `/flows/<id>/edit`

### 2a. Open the Send Message panel

1. Click the **Send Confirmation** node.
2. Right rail opens with the panel.

**Look for**:
- Header reads **"Message"** (renamed from Source Material).
- Three fields: **TITLE**, **CONTENT** (with Generate-with-Joule purple button), **SOURCES (OPTIONAL)** — dashed-border drop zone with attachment icon and helper text. The Sources zone is a placeholder; clicking does nothing yet.
- Distribute To shows **3/3 ready** — Email, SMS, Push all enabled and pre-populated.

### 2b. Channel-true inline previews (the big visual fix)

1. Click each tab: **Email**, **SMS**, **Push**.

**Look for**:
- **Email tab**: white email-client card with avatar (TechMart Global initial), sender + timestamp, subject line, body. Looks like a real email preview, NOT a generic box.
- **SMS tab**: phone-icon header, grey iMessage-style bubble.
- **Push tab**: iOS-style notification with orange bell icon, app name in caps, title, body, "now" timestamp.
- Below each preview: quiet two-button row with **Adapt for [channel]** (purple, only when source is set but channel content empty) and **Open editor** (outline). The preview is the visual focus, not the buttons.

### 2c. Generate with Joule

1. Click **Generate with Joule**.
2. 1.2s "Joule is drafting…" with bouncing dots, then 2 draft cards.
3. Click a draft → fills CONTENT.

### 2d. Adapt for channel

If you clear a channel's content (or test with a node that doesn't have all channels populated), click **Adapt for SMS/Push** — Joule produces channel-appropriate variants.

---

## 3. Channel editor — composite email blocks

1. Click **Open editor** on the Email tab.
2. Lands at `/flows/.../edit/channel/.../email`.

**Look for**:
- Toolbar: "<Title> · Email"
- **ADD BLOCK** with three categorised groups:
  - **Layout**: Header, Hero, Two-column, Divider, Spacer, Footer
  - **Content**: Heading, Text, Image, Gallery, Video, Quote, Button
  - **Commerce**: Product card, Recommendations
- **Block list** with composite blocks:
  - **Header** (logo + nav links)
  - **Hero** with heading + subhead + CTA + image fields, purple-accent left border, marked editable
  - **Text** (body)
  - **Recommendations** with **Joule "Personalized" badge**, "3 products" hint
  - **Footer** with tagline + unsubscribe text
- **Live preview** on the right shows everything rendered:
  - LOGO mark + Shop / About / Help nav
  - **Hero** with image placeholder + purple gradient overlay carrying "Welcome to TechMart" + subhead + CTA button
  - Body text
  - **Picked for you** with "Personalized" badge and 3-up product card grid (Linen tee $32, Wool socks $14, Canvas tote $28)
  - Footer card

**Test add a block**:
- Click any new block in the toolbar (e.g. **Quote** → quote block with quotation mark style appears in both list and preview).

---

## 4. Save → list → overview

1. Back arrow returns to flow editor.
2. Click **Save** in the top toolbar.
3. Brief "Saved" green flash, then navigate to `/flows`.

**Look for**:
- Engagement Flows list, **Post-Purchase Follow-Up** at the top (today's date).

4. Click the row → `/flows/<id>` overview page.

**Look for**:
- Breadcrumbs, page title **Post-Purchase Follow-Up**, Commerce dot, last modified.
- **Edit / Simulate / Activate** action toolbar (Simulate has the proper lab-style icon).
- KPI strip: 0 / 15,000 / **8** Steps / **Draft** Status.
- **About card**: clean Fiori key-value rows — **Description**, Created, Line of Business, **Status with dropdown arrow**. Click the status pill → cycles through Draft → Active → Paused. Looks Fiori-native.
- **Performance card**: matching key-value rhythm.
- **Flow Steps** card: tree with proper branch labels:
  - Decision badge says "Email Opened?"
  - Branch buttons say **"Opened"** and **"Not Opened"** — matching the badge, no more "Yes/No" mismatch.
- **No Walkthrough card** anywhere — it's gone.

5. Click **Edit** → back to editor with all content intact.

---

## 5. Simulation — channel highlight + validated state

1. From overview or editor, click **Simulate**.
2. Lands at `/flows/<id>/simulate`.

**Look for**:
- **Test Personas** panel on the right.
- Each persona card now shows a **"Prefers [channel]"** chip in its preferred-channel color:
  - Ryan — Field Sales Representative → green **📧 Prefers Email**
  - Richard — Marketing Manager → orange **🔔 Prefers Push**
  - Sarah — Sales Manager → blue **📱 Prefers SMS** (if a third path exists)
- All persona cards have primary blue **Select & Start** buttons.

3. Click **Select & Start** on Ryan.

**Look for** (on the canvas):
- Send Confirmation node's **EMAIL** badge is **highlighted**: saturated green background, white text, soft glow ring.
- SMS and Push badges are dimmed.
- Right panel shows step-by-step walkthrough.
- Path Coverage at bottom shows Ryan's path / Richard's path tracking.

4. Step through Ryan's path with **Next** button. Email stays highlighted on every Send Message node he traverses.
5. After completing Ryan's path, his persona card changes:
   - Tick mark (green checkmark) next to his name.
   - Background tinted green.
   - Button becomes **"Start again"** in **Default** (outline) design with refresh icon.
   - Path Coverage updates: Ryan's path is validated.

6. Click **Select & Start** on Richard.
   - Now the **PUSH** badge highlights orange-saturated on each Send Message node.
   - Different path (the "Not Opened" branch).
7. Walk through Richard's path. After completion, he becomes secondary too.

8. Click **Reset** → all back to primary buttons.

---

## 6. Polished demo script (3 minutes)

> "On the Dashboard, the user describes what they want."

1. Click *"Design a post-purchase follow-up"* → **navigates to full-screen Joule** → 3s thinking → **proposal card** with breakdown by node-kind, omnichannel badges.
2. Click **Accept & open editor**. "8 steps already wired — every Send Message node is omnichannel out of the box."
3. Click **Send Confirmation**. "One Message node. Title, Content, Sources." Gesture at the **Sources** drop zone: "I can drop a brief, an image, or a doc — Joule uses it to write better content."
4. Click **Generate with Joule** → drafts → pick. "Joule writes the message; I edit if I want."
5. Click each tab. "Channel-true previews — this is how the email actually looks in someone's inbox, this is the SMS bubble, this is an iOS push." Click **Open editor** on Email.
6. "Real composite blocks: Hero, Product Recommendations personalized by Joule, Footer. I can add more — Layout, Content, Commerce." Optionally drop a Quote block in.
7. Save & Close → back to flow → **Save** in toolbar. "Land on the Engagement Flows list — my new flow at the top."
8. Click row → **redesigned overview**: Fiori-clean About card, branch labels matching decision badges ("Opened" / "Not Opened"), no orphan Walkthrough card.
9. Click **Simulate** → pick **Ryan**. "AI-generated test personas — each has a preferred channel based on their profile. Watch what happens on the canvas." Email badges glow on every Send Message node his path touches.
10. Walk to the end. Ryan's card becomes **Start again** with a checkmark. "His path is validated."
11. Pick **Richard** — push glows on his path. "Same flow, different audience, different channel."

Total time: ~3 minutes if you don't stop to explain every detail; ~5 minutes with narration.

---

## What changed since round 1

- Joule moved from the bottom footer to a dedicated `/joule` full-screen route.
- All three demo prompts now route to populated, omnichannel templates (Order Confirmation, Welcome Series, Cart Recovery).
- Send Message panel renamed to **Message**; Title + Content + **Sources** placeholder drop zone.
- Inline channel previews are now actual phone/email/push frames, not generic cards.
- Email block library is real: Hero, Product card, Product recommendations (with Joule personalization badge), Image gallery, Quote, Video, Two-column, Header, Footer — categorised in the toolbar.
- Default email blocks now produce a real-looking email out of the box.
- About card on overview matches Fiori key-value pattern with description as a row.
- Status pill on overview is clickable — cycles state.
- Walkthrough card removed.
- Edge labels on canvas/overview now use the decision node's `yesLabel` / `noLabel` (e.g. "Opened" / "Not Opened") consistently.
- Test personas in simulation show their preferred channel.
- During a walkthrough, the persona's preferred channel **highlights** on every Send Message node on their path.
- After a persona's path validates, their card switches to a secondary "Start again" button with a tick mark.
