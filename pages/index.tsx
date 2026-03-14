"use client"

import Link from 'next/link';
import { SignInButton, SignedIn, SignedOut, UserButton } from '@clerk/nextjs';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-200/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-200/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3"></div>

      <div className="relative container mx-auto px-4 py-8">
        {/* Navigation */}
        <nav className="flex justify-between items-center mb-20 px-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              SaaSDesk
            </h1>
          </div>
          <div>
            <SignedOut>
              <SignInButton mode="modal">
                <button className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-6 rounded-full transition-all duration-200 text-sm shadow-lg shadow-slate-900/10">
                  Sign In
                </button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <div className="flex items-center gap-4">
                <Link
                  href="/product"
                  className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-6 rounded-full transition-all duration-200 text-sm shadow-lg shadow-slate-900/10"
                >
                  Go to App
                </Link>
                <UserButton showName={true} />
              </div>
            </SignedIn>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="text-center pt-8 pb-20">
          <div className="inline-block mb-6 px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
            AI-Powered IT Support
          </div>
          <h2 className="text-5xl sm:text-7xl font-extrabold text-slate-900 mb-6 tracking-tight leading-[1.1]">
            Resolve tickets
            <br />
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
              in seconds
            </span>
          </h2>
          <p className="text-lg text-slate-500 mb-14 max-w-xl mx-auto leading-relaxed">
            Turn IT support tickets into structured incident reports, prioritized resolution steps, and professional user emails — instantly.
          </p>

          {/* CTA */}
          <div className="flex justify-center gap-4 mb-20">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3.5 px-8 rounded-full text-base transition-all duration-200 shadow-xl shadow-blue-600/25 hover:shadow-blue-600/40 hover:-translate-y-0.5">
                  Get Started Free
                </button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <Link href="/product">
                <button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3.5 px-8 rounded-full text-base transition-all duration-200 shadow-xl shadow-blue-600/25 hover:shadow-blue-600/40 hover:-translate-y-0.5">
                  Open Ticket Resolver
                </button>
              </Link>
            </SignedIn>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="group bg-white/80 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-7 text-left hover:shadow-xl hover:shadow-blue-600/5 transition-all duration-300 hover:-translate-y-1">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-5">
                <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-slate-900 mb-2">Technical Incident Reports</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Generate formal incident reports with root cause analysis, impact scope, and technical identifiers.
              </p>
            </div>

            <div className="group bg-white/80 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-7 text-left hover:shadow-xl hover:shadow-emerald-600/5 transition-all duration-300 hover:-translate-y-1">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-5">
                <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-slate-900 mb-2">Resolution Steps</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Prioritized step-by-step guides tagged with urgency levels and time estimates.
              </p>
            </div>

            <div className="group bg-white/80 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-7 text-left hover:shadow-xl hover:shadow-violet-600/5 transition-all duration-300 hover:-translate-y-1">
              <div className="w-12 h-12 bg-violet-100 rounded-xl flex items-center justify-center mb-5">
                <svg className="w-6 h-6 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-slate-900 mb-2">User Status Emails</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Draft clear, friendly, jargon-free emails to keep users informed about their tickets.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center pb-8">
          <div className="flex items-center justify-center gap-6 text-xs text-slate-400 font-medium uppercase tracking-wider">
            <span>Enterprise Ready</span>
            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
            <span>Secure</span>
            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
            <span>AI-Powered</span>
          </div>
        </div>
      </div>
    </main>
  );
}
