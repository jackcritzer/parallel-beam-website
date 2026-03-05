"use client";

import { useMemo, useState } from "react";

type FormState = "idle" | "submitting" | "success" | "error";

function isValidEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function ContactForm() {
    const [state, setState] = useState<FormState>("idle");
    const [error, setError] = useState<string | null>(null);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [topic, setTopic] = useState("General");
    const [orderNumber, setOrderNumber] = useState("");
    const [message, setMessage] = useState("");

    // Compatibility helpers (only shown for Compatibility topic)
    const [spindleSize, setSpindleSize] = useState("");
    const [hoseSize, setHoseSize] = useState("");

    // Honeypot field (basic spam reduction)
    const [company, setCompany] = useState("");

    // For success message, store the last submitted email before clearing fields
    const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

    const showCompatibilityFields = topic === "Compatibility";

    const canSubmit = useMemo(() => {
        if (state === "submitting") return false;
        if (!name.trim()) return false;
        if (!isValidEmail(email)) return false;
        if (!message.trim()) return false;
        if (message.length < 5 || message.length > 2000) return false;
        return true;
    }, [state, name, email, message]);

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);

        if (!canSubmit) return;

        setState("submitting");
        try {
            // Capture email for success display before clearing
            setSubmittedEmail(email.trim());

            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    email,
                    topic,
                    orderNumber,
                    message,
                    company, // honeypot
                    // Optional fields (only meaningful for Compatibility)
                    spindleSize: showCompatibilityFields ? spindleSize : "",
                    hoseSize: showCompatibilityFields ? hoseSize : "",
                }),
            });

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(data?.error || "Failed to send message.");
            }

            setState("success");
            setName("");
            setEmail("");
            setTopic("General");
            setOrderNumber("");
            setMessage("");
            setCompany("");
            setSpindleSize("");
            setHoseSize("");
        } catch (err: any) {
            setState("error");
            setError(err?.message || "Something went wrong.");
        }
    }

    return (
        <div className="rounded-3xl border border-black/10 bg-white/70 p-6 shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
            <h2 className="text-lg font-semibold text-black">Send a message</h2>

            <form onSubmit={onSubmit} className="mt-5 grid gap-4">
                {/* Honeypot (should stay empty) */}
                <div className="hidden">
                    <label className="text-sm text-black/70">
                        Company
                        <input
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-black"
                            autoComplete="off"
                            tabIndex={-1}
                        />
                    </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-sm text-black/70">
                        Name
                        <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-black outline-none focus:ring-2 focus:ring-black/10"
                            placeholder="Your name"
                            autoComplete="name"
                            required
                        />
                    </label>

                    <label className="text-sm text-black/70">
                        Email
                        <input
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-black outline-none focus:ring-2 focus:ring-black/10"
                            placeholder="you@example.com"
                            autoComplete="email"
                            required
                        />
                    </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-sm text-black/70">
                        Topic
                        <select
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-black outline-none focus:ring-2 focus:ring-black/10"
                        >
                            <option>General</option>
                            <option>Product question</option>
                            <option>Compatibility</option>
                            <option>Shipping timeline</option>
                            <option>Order help</option>
                            <option>Returns</option>
                        </select>
                    </label>

                    <label className="text-sm text-black/70">
                        Order number (optional)
                        <input
                            value={orderNumber}
                            onChange={(e) => setOrderNumber(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-black outline-none focus:ring-2 focus:ring-black/10"
                            placeholder="#1234"
                            autoComplete="off"
                        />
                    </label>
                </div>

                {showCompatibilityFields ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="text-sm text-black/70">
                            Spindle size (if known)
                            <input
                                value={spindleSize}
                                onChange={(e) => setSpindleSize(e.target.value)}
                                className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-black outline-none focus:ring-2 focus:ring-black/10"
                                placeholder='Example: 65mm, 80mm, "unknown"'
                                autoComplete="off"
                            />
                        </label>

                        <label className="text-sm text-black/70">
                            Vac hose size (if known)
                            <input
                                value={hoseSize}
                                onChange={(e) => setHoseSize(e.target.value)}
                                className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-black outline-none focus:ring-2 focus:ring-black/10"
                                placeholder='Example: 2.5", 4", "unknown"'
                                autoComplete="off"
                            />
                        </label>
                    </div>
                ) : null}

                <label className="text-sm text-black/70">
                    Message
                    <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="mt-1 min-h-[140px] w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-black outline-none focus:ring-2 focus:ring-black/10"
                        placeholder={
                            showCompatibilityFields
                                ? "Tell us what machine/material you’re using, approximate thickness, and what you’re trying to do."
                                : "Tell us what you're trying to do and what product you're looking at."
                        }
                        required
                    />
                </label>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <button
                        type="submit"
                        disabled={!canSubmit}
                        className="inline-flex items-center justify-center rounded-full border border-black/10 bg-black px-5 py-2 text-sm font-medium text-white hover:bg-black/90 disabled:opacity-40"
                    >
                        {state === "submitting" ? "Sending..." : "Send message"}
                    </button>

                    {state === "success" ? (
                        <div className="text-sm text-black/70">
                            Sent. We’ll reply to{" "}
                            <span className="font-medium text-black">{submittedEmail ?? "your email"}</span>.
                        </div>
                    ) : null}

                    {state === "error" ? (
                        <div className="text-sm text-red-600">{error || "Failed to send."}</div>
                    ) : null}
                </div>

                <div className="text-xs text-black/50">
                    By sending this message you agree to be contacted about your inquiry.
                </div>
            </form>
        </div>
    );
}