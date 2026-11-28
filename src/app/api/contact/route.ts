import { NextResponse } from "next/server";
import { SITE_INFO } from "@/data/siteData";

interface ContactPayload {
  fullName?: unknown;
  email?: unknown;
  phone?: unknown;
  enquiryType?: unknown;
  message?: unknown;
  consent?: unknown;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const enquiryType =
    typeof body.enquiryType === "string" ? body.enquiryType.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const consent = body.consent === true;

  if (!fullName || !EMAIL_RE.test(email) || !enquiryType || !message || !consent) {
    return NextResponse.json(
      { error: "Please complete all required fields and consent to proceed." },
      { status: 400 }
    );
  }

  const submittedAt = new Date().toISOString();
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
  const resendApiKey = process.env.RESEND_API_KEY;

  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          enquiryType,
          message,
          consent,
          submittedAt,
          source: "virtushr-contact-page",
        }),
      });
      if (!res.ok) {
        return NextResponse.json(
          { error: "Unable to deliver your enquiry right now. Please try Email or WhatsApp below." },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true });
    } catch {
      return NextResponse.json(
        { error: "Unable to deliver your enquiry right now. Please try Email or WhatsApp below." },
        { status: 502 }
      );
    }
  }

  if (resendApiKey) {
    const toEmail = process.env.CONTACT_TO_EMAIL || SITE_INFO.email;
    const fromEmail =
      process.env.CONTACT_FROM_EMAIL || "VirtusHR Website <onboarding@resend.dev>";

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `[VirtusHR Contact] ${enquiryType} — ${fullName}`,
          text: [
            `New Contact Enquiry (${submittedAt})`,
            `Name: ${fullName}`,
            `Email: ${email}`,
            `Phone: ${phone || "Not provided"}`,
            `Enquiry Type: ${enquiryType}`,
            "",
            "Message:",
            message,
          ].join("\n"),
        }),
      });
      if (!res.ok) {
        return NextResponse.json(
          { error: "Unable to deliver your enquiry right now. Please try Email or WhatsApp below." },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true });
    } catch {
      return NextResponse.json(
        { error: "Unable to deliver your enquiry right now. Please try Email or WhatsApp below." },
        { status: 502 }
      );
    }
  }

  return NextResponse.json(
    {
      error:
        "Direct server delivery is not configured. Please send your enquiry via Email or WhatsApp below.",
      code: "DELIVERY_UNCONFIGURED",
    },
    { status: 503 }
  );
}
