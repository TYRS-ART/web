// Only imported by the enquiry server action.

/** Slack treats these three characters as markup in message text. */
function escapeSlack(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

/**
 * Posts a copy of the enquiry to a Slack channel through an incoming webhook
 * (SLACK_ENQUIRY_WEBHOOK_URL). Without the variable it does nothing. A failure is
 * only logged: the email is what counts, so Slack never turns a sent enquiry into an error.
 */
export async function postEnquiryToSlack(subject: string, text: string) {
  const url = process.env.SLACK_ENQUIRY_WEBHOOK_URL;
  if (!url) return;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: subject,
        blocks: [
          { type: "header", text: { type: "plain_text", text: subject.slice(0, 150) } },
          { type: "section", text: { type: "mrkdwn", text: escapeSlack(text).slice(0, 3000) } },
        ],
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) console.error("[enquiry] Slack refused the copy:", response.status, await response.text());
  } catch (error) {
    console.error("[enquiry] Slack copy failed:", error instanceof Error ? error.message : error);
  }
}
