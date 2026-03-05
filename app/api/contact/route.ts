import { NextResponse } from "next/server";
import { Resend } from "resend";

import { headers } from "next/headers";
import { contactRatelimit } from "@/lib/security/ratelimit";

type ContactPayload = {
    name: string;
    email: string;
    topic?: string;
    orderNumber?: string;
    message: string;
    company?: string; // honeypot
    spindleSize: string;
    hoseSize: string;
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
    const fromEmail = process.env.CONTACT_FROM_EMAIL || "support@mail.parallelbeam.com";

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
    const spindleSize = clamp(body?.spindleSize?.trim() || "", 20);
    const hoseSize = clamp(body?.hoseSize?.trim() || "", 20);

    // Honeypot triggered => pretend success
    if (company) {
        console.log('HONEYPOT')
        return NextResponse.json({ ok: true });
    }

    if (!name) return NextResponse.json({ error: "Name is required." }, { status: 400 });
    if (!isValidEmail(email)) return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    if (!message || message.length < 5 || message.length > 2000) {
        return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const resend = new Resend(resendKey);

    const subjectParts = [`[Contact Form] ${topic}`];
    if (orderNumber) subjectParts.push(`Order ${orderNumber}`);
    const subject = subjectParts.join(" — ");

    const lines: (string | null)[] = [
        `New contact form submission`,
        ``,
        `Name: ${name}`,
        `Email: ${email}`,
        `Topic: ${topic}`,
        orderNumber ? `Order: ${orderNumber}` : null,
    ];

    // Only include compatibility details if provided
    if (spindleSize || hoseSize) {
        lines.push(
            ``,
            `Compatibility Details:`,
            spindleSize ? `Spindle size: ${spindleSize}` : null,
            hoseSize ? `Hose size: ${hoseSize}` : null
        );
    }

    lines.push(
        ``,
        `Message:`,
        message,
    );

    const text = lines.filter(Boolean).join("\n");

    try {
        const { data, error } = await resend.emails.send({
            from: fromEmail,
            to: toEmail,
            replyTo: email,
            subject,
            text,
        });

        if (error) {
            return NextResponse.json(
                { error: error.message || "Failed to send email." },
                { status: 500 }
            );
        }

        return NextResponse.json({ ok: true });
    } catch (err: any) {
        return NextResponse.json(
            { error: err?.message || "Failed to send email." },
            { status: 500 }
        );
    }
}