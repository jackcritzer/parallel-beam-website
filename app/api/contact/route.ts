import { NextResponse } from "next/server";
import { Resend } from "resend";

import { headers } from "next/headers";
import { contactRatelimit } from "@/app/lib/security/ratelimit";

type ContactPayload = {
    name: string;
    email: string;
    topic?: string;
    orderNumber?: string;
    message: string;
    company?: string; // honeypot
};

function isValidEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function clamp(str: string, max: number) {
    const s = (str ?? "").toString();
    return s.length > max ? s.slice(0, max) : s;
}

function getClientIp(h: Headers) {
    // Vercel commonly sets x-forwarded-for as "client, proxy1, proxy2"
    const xff = h.get("x-forwarded-for");
    if (xff) return xff.split(",")[0]?.trim() || "unknown";
    return h.get("x-real-ip") || "unknown";
}

export async function POST(req: Request) {
    const h = await headers();
    const ip = getClientIp(h);

    const { success, reset, remaining } = await contactRatelimit.limit(`ip:${ip}`);

    if (!success) {
        // reset is a unix ms timestamp
        const retryAfterSeconds = Math.max(1, Math.ceil((reset - Date.now()) / 1000));

        return NextResponse.json(
            {
                error: "Too many requests. Please wait a bit and try again.",
                retryAfterSeconds,
                remaining,
            },
            {
                status: 429,
                headers: {
                    "Retry-After": String(retryAfterSeconds),
                },
            }
        );
    }

    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL || "support@parallelbeam.com";
    const fromEmail = process.env.CONTACT_FROM_EMAIL || "onboarding@resend.dev";

    if (!resendKey) {
        return NextResponse.json({ error: "Missing RESEND_API_KEY" }, { status: 500 });
    }

    let body: ContactPayload | null = null;
    try {
        body = (await req.json()) as ContactPayload;
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const name = clamp(body?.name?.trim() || "", 120);
    const email = clamp(body?.email?.trim() || "", 180);
    const topic = clamp(body?.topic?.trim() || "General", 80);
    const orderNumber = clamp(body?.orderNumber?.trim() || "", 80);
    const message = clamp(body?.message?.trim() || "", 5000);
    const company = (body?.company || "").trim(); // honeypot

    console.log(name, email, message, toEmail, fromEmail)

    // Honeypot triggered => pretend success
    if (company) {
        return NextResponse.json({ ok: true });
    }

    if (!name) return NextResponse.json({ error: "Name is required." }, { status: 400 });
    if (!isValidEmail(email)) return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    if (!message || message.length === 0) {
        return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const resend = new Resend(resendKey);

    const subjectParts = [`[PB Contact] ${topic}`];
    if (orderNumber) subjectParts.push(`Order ${orderNumber}`);
    const subject = subjectParts.join(" — ");

    const text = [
        `New contact form submission`,
        ``,
        `Name: ${name}`,
        `Email: ${email}`,
        `Topic: ${topic}`,
        orderNumber ? `Order: ${orderNumber}` : null,
        ``,
        `Message:`,
        message,
        ``,
        `—`,
        `Sent from parallelbeam.com contact form`,
    ]
        .filter(Boolean)
        .join("\n");

    try {
        await resend.emails.send({
            from: fromEmail,
            to: toEmail,
            replyTo: email, // lets you hit reply in Gmail and respond to the customer
            subject,
            text,
        });

        /* // Optional: auto-reply (comment out if you don't want it)
        await resend.emails.send({
            from: fromEmail,
            to: email,
            subject: "We received your message",
            text: [
                `Hi ${name},`,
                ``,
                `Thanks for reaching out to Parallel Beam. We received your message and will respond within 1–2 business days.`,
                ``,
                `If you’re asking about compatibility, including your machine/material/setup details helps us answer faster.`,
                ``,
                `— Parallel Beam`,
            ].join("\n"),
        }); */

        return NextResponse.json({ ok: true });
    } catch (err: any) {
        return NextResponse.json(
            { error: err?.message || "Failed to send email." },
            { status: 500 }
        );
    }
}