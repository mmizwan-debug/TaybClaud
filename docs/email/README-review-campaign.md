# Google review email campaign (started 18 Dec 2026)

Owner-approved. Sender: hello@taybmeals.com (Gmail connector).
Tracking list: Google Sheet 1lrVDtDSnbk7PTVCd_uNNMv6wDiNwU6h4nhlbuvQF9NY, tab "Review Campaign"
(cols: Name, First name, Email, WhatsApp, Renewals, Status, Email 1 sent, Reminder sent, Reviewed on Google, Notes).

Rules
- One email each, sent individually. Max 30 new emails a day.
- One reminder only, 6+ days after Email 1, only if not reviewed. Then stop.
- Before sending anything, check Google Business Profile reviews (business id 17791589118029518376).
  Mark matching names "Reviewed on Google" = date, and never email them again.
- If a client replies "stop", put "STOP" in Reviewed col / Notes and never email again.
- Never ask for 5 stars, never give review text, never say "small team".

Templates (replace {{NAME}} with First name)
- review-email-1.html  subject: "A quick favour, {{NAME}}?"
- review-email-2-reminder.html  subject: "Re: A quick favour, {{NAME}}?"
Inline images, in this order (all inline:true): att0 = review-logo.png (image/png, the site logo images/logo.png), att1 = review-banner.jpg (image/jpeg), att2 = review-google-badge.png (image/png, Google G + stars badge).
Design v2 from 18 Dec (owner asked for the real site logo + a clear Google review badge and visible link). The first 30 emails on 18 Dec used v1.
Review link: https://g.page/r/CUAOwy4aEPlqEAE/review
