interface SendEmailParams {
  to: string;
  subject: string;
  text: string;
}

export async function sendSampleNotificationEmail({
  to,
  subject,
  text,
}: SendEmailParams): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || "SampleFlow <onboarding@resend.dev>";

  if (!apiKey) {
    console.log(
      `[SampleFlow Email] Skipped "${subject}" to ${to} (RESEND_API_KEY not configured).`,
    );
    return false;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, text }),
    });

    if (!res.ok) {
      console.error(`[SampleFlow Email] Failed (${res.status}) sending to ${to}`);
      return false;
    }

    return true;
  } catch (err) {
    console.error("[SampleFlow Email] Error sending email:", err);
    return false;
  }
}
