"use client"

import { useState, useMemo, FormEvent } from 'react';
import { useAuth } from '@clerk/nextjs';
import DatePicker from 'react-datepicker';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { fetchEventSource } from '@microsoft/fetch-event-source';
import { Protect, PricingTable, UserButton } from '@clerk/nextjs';

const sectionConfig = [
    {
        key: 'incident',
        heading: '## Technical Incident Report',
        title: 'Technical Incident Report',
        icon: (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
        ),
        color: 'blue',
        bgIcon: 'bg-blue-100',
        textIcon: 'text-blue-600',
        border: 'border-blue-200',
        headerBg: 'bg-blue-50',
    },
    {
        key: 'resolution',
        heading: '## Resolution Steps',
        title: 'Resolution Steps',
        icon: (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
        ),
        color: 'emerald',
        bgIcon: 'bg-emerald-100',
        textIcon: 'text-emerald-600',
        border: 'border-emerald-200',
        headerBg: 'bg-emerald-50',
    },
    {
        key: 'email',
        heading: '## User Status Email',
        title: 'User Status Email',
        icon: (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
        ),
        color: 'violet',
        bgIcon: 'bg-violet-100',
        textIcon: 'text-violet-600',
        border: 'border-violet-200',
        headerBg: 'bg-violet-50',
    },
];

function parseSections(raw: string) {
    const sections = { incident: '', resolution: '', email: '' };

    // Use regex to find ## or ### headings on their own line
    const incidentMatch = raw.match(/^#{2,3}\s+Technical Incident Report\s*$/m);
    const resolutionMatch = raw.match(/^#{2,3}\s+Resolution Steps\s*$/m);
    const emailMatch = raw.match(/^#{2,3}\s+User Status Email\s*$/m);

    const incidentIdx = incidentMatch ? raw.indexOf(incidentMatch[0]) : -1;
    const resolutionIdx = resolutionMatch ? raw.indexOf(resolutionMatch[0]) : -1;
    const emailIdx = emailMatch ? raw.indexOf(emailMatch[0]) : -1;

    function contentAfter(idx: number, matchLen: number, endIdx: number): string {
        const start = idx + matchLen;
        return raw.slice(start, endIdx).trim();
    }

    if (incidentIdx !== -1) {
        const end = resolutionIdx !== -1 ? resolutionIdx : emailIdx !== -1 ? emailIdx : raw.length;
        sections.incident = contentAfter(incidentIdx, incidentMatch![0].length, end);
    }
    if (resolutionIdx !== -1) {
        const end = emailIdx !== -1 ? emailIdx : raw.length;
        sections.resolution = contentAfter(resolutionIdx, resolutionMatch![0].length, end);
    }
    if (emailIdx !== -1) {
        sections.email = contentAfter(emailIdx, emailMatch![0].length, raw.length);
    }

    return sections;
}

function TicketForm() {
    const { getToken } = useAuth();

    // Form state
    const [ticketId, setTicketId] = useState('');
    const [reportedBy, setReportedBy] = useState('');
    const [issueCategory, setIssueCategory] = useState('Network');
    const [submittedDate, setSubmittedDate] = useState<Date>(new Date());
    const [issueDescription, setIssueDescription] = useState('');

    // Streaming state
    const [output, setOutput] = useState('');
    const [loading, setLoading] = useState(false);

    const sections = useMemo(() => parseSections(output), [output]);
    const hasSections = sections.incident || sections.resolution || sections.email;

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setOutput('');
        setLoading(true);

        const jwt = await getToken();
        if (!jwt) {
            setOutput('Authentication required');
            setLoading(false);
            return;
        }

        const controller = new AbortController();
        let buffer = '';

        await fetchEventSource('/api', {
            signal: controller.signal,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${jwt}`,
            },
            body: JSON.stringify({
                ticket_id: ticketId,
                reported_by: reportedBy,
                issue_category: issueCategory,
                submitted_date: submittedDate.toISOString().split('T')[0],
                issue_description: issueDescription,
            }),
            onmessage(ev) {
                try {
                    buffer += JSON.parse(ev.data);
                } catch {
                    buffer += ev.data;
                }
                setOutput(buffer);
            },
            onclose() {
                setLoading(false);
            },
            onerror(err) {
                console.error('SSE error:', err);
                controller.abort();
                setLoading(false);
            },
        });
    }

    const inputClasses = "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 focus:bg-white";
    const labelClasses = "block text-sm font-semibold text-slate-700 mb-1.5";

    return (
        <div className="container mx-auto px-4 py-10 max-w-6xl">
            {/* Header */}
            <div className="mb-10">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                        Ticket Resolver
                    </h1>
                </div>
                <p className="text-slate-500 text-sm">
                    Submit a support ticket and get an AI-generated incident report, resolution steps, and user email.
                </p>
            </div>

            {/* Form Section */}
            <form onSubmit={handleSubmit} className="mb-10">
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 mb-5">
                        <div>
                            <label htmlFor="ticketId" className={labelClasses}>
                                Ticket ID
                            </label>
                            <input
                                id="ticketId"
                                type="text"
                                required
                                value={ticketId}
                                onChange={(e) => setTicketId(e.target.value)}
                                className={inputClasses}
                                placeholder="e.g. TKT-20240312-001"
                            />
                        </div>

                        <div>
                            <label htmlFor="reportedBy" className={labelClasses}>
                                Reported By
                            </label>
                            <input
                                id="reportedBy"
                                type="text"
                                required
                                value={reportedBy}
                                onChange={(e) => setReportedBy(e.target.value)}
                                className={inputClasses}
                                placeholder="Name or employee ID"
                            />
                        </div>

                        <div>
                            <label htmlFor="issueCategory" className={labelClasses}>
                                Issue Category
                            </label>
                            <select
                                id="issueCategory"
                                value={issueCategory}
                                onChange={(e) => setIssueCategory(e.target.value)}
                                className={inputClasses}
                            >
                                <option value="Network">Network</option>
                                <option value="Hardware">Hardware</option>
                                <option value="Software">Software</option>
                                <option value="Access">Access</option>
                                <option value="Email">Email</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="submittedDate" className={labelClasses}>
                                Submitted Date
                            </label>
                            <DatePicker
                                id="submittedDate"
                                selected={submittedDate}
                                onChange={(date: Date | null) => date && setSubmittedDate(date)}
                                dateFormat="yyyy-MM-dd"
                                placeholderText="Select date"
                                className={inputClasses}
                            />
                        </div>
                    </div>

                    <div className="mb-5">
                        <label htmlFor="issueDescription" className={labelClasses}>
                            Issue Description
                        </label>
                        <textarea
                            id="issueDescription"
                            required
                            rows={4}
                            value={issueDescription}
                            onChange={(e) => setIssueDescription(e.target.value)}
                            className={inputClasses + " resize-none"}
                            placeholder="Describe the issue in detail..."
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-400 disabled:to-slate-400 text-white font-semibold py-3 px-8 rounded-xl transition-all duration-200 shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 disabled:shadow-none flex items-center gap-2 text-sm"
                    >
                        {loading ? (
                            <>
                                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                                </svg>
                                Resolving Ticket...
                            </>
                        ) : (
                            <>
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                Resolve Ticket
                            </>
                        )}
                    </button>
                </div>
            </form>

            {/* Output: Always 3 Section Cards */}
            <div className="grid md:grid-cols-3 gap-6">
                {sectionConfig.map((cfg, idx) => {
                    const content = sections[cfg.key as keyof typeof sections];
                    // Before headings arrive, show early streamed text in first card
                    const earlyContent = idx === 0 && !hasSections && output.length > 0 ? output : '';
                    const displayContent = content || earlyContent;
                    const isActive = displayContent.length > 0;
                    const isStreaming = loading && (
                        (idx === 0 && !hasSections && output.length > 0) ||
                        (isActive && (
                            (idx === 0 && !sections.resolution) ||
                            (idx === 1 && sections.resolution && !sections.email) ||
                            (idx === 2 && sections.email)
                        ))
                    );

                    return (
                        <div
                            key={cfg.key}
                            className={`bg-white border rounded-2xl shadow-sm overflow-hidden transition-all duration-300 ${
                                isActive ? 'border-slate-200 opacity-100' : output ? 'border-slate-200 opacity-40' : 'border-dashed border-slate-300 bg-white/50'
                            }`}
                        >
                            {/* Card Header */}
                            <div className={`px-5 py-4 border-b ${isActive ? cfg.headerBg + ' border-slate-100' : 'bg-slate-50 border-slate-100'} flex items-center justify-between`}>
                                <div className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${isActive ? cfg.bgIcon + ' ' + cfg.textIcon : 'bg-slate-200 text-slate-400'}`}>
                                        {cfg.icon}
                                    </div>
                                    <h3 className="text-sm font-semibold text-slate-900">{cfg.title}</h3>
                                </div>
                                {isStreaming && (
                                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse-dot"></span>
                                )}
                            </div>

                            {/* Card Body */}
                            <div className="p-5 max-h-[60vh] overflow-y-auto">
                                {isActive ? (
                                    <div className="markdown-content prose prose-sm max-w-none">
                                        <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>
                                            {displayContent}
                                        </ReactMarkdown>
                                    </div>
                                ) : output ? (
                                    <div className="flex flex-col items-center justify-center py-10 text-center">
                                        <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center mb-3">
                                            <svg className="w-5 h-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </div>
                                        <p className="text-xs text-slate-400">Waiting...</p>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-10 text-center">
                                        <div className={`w-12 h-12 ${cfg.bgIcon} rounded-xl flex items-center justify-center mb-4 opacity-50`}>
                                            <span className={cfg.textIcon}>{cfg.icon}</span>
                                        </div>
                                        <p className="text-xs text-slate-300">Will appear after resolving a ticket</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default function Product() {
    return (
        <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <div className="absolute top-5 right-6">
                <UserButton showName={true} />
            </div>
            <Protect
                plan="premium_subscription"
                fallback={
                    <div className="container mx-auto px-4 py-16">
                        <div className="text-center mb-10">
                            <div className="inline-block mb-4 px-4 py-1.5 bg-amber-100 text-amber-700 rounded-full text-sm font-medium">
                                Premium Feature
                            </div>
                            <h2 className="text-3xl font-bold text-slate-900 mb-3">
                                Upgrade to Premium
                            </h2>
                            <p className="text-slate-500 max-w-md mx-auto">
                                Subscribe to access the IT Help Desk Ticket Resolver and unlock AI-powered support.
                            </p>
                        </div>
                        <PricingTable />
                    </div>
                }
            >
                <TicketForm />
            </Protect>
        </main>
    );
}
