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
Design v3 from 20 Dec 2026 (owner approved): short, plain, no images, so send with NO attachments.
Button note: Gmail removes the shorthand "background" style. Use background-color (done in v3) and keep the plain link line under the button.
v1 = first 30 emails (18 Dec), v2 = 60 emails (19 and 20 Dec), v3 = from row 92 on, and all reminders.
Email proof records for taybmeals.com (DNS is on Vercel): SPF, DMARC (p=none) and DKIM (google._domainkey) all added 20 Dec 2026; DKIM turned on in Google Admin the same day. If DKIM ever goes missing, do not send.
Review link: https://g.page/r/CUAOwy4aEPlqEAE/review
