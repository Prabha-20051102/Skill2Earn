import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, CheckCircle2, CreditCard, ArrowRight } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';

const HowItWorksPage = () => {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-14">
        <div className="text-center max-w-3xl mx-auto">
          <span className="rounded-full bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary">
            How Skill2Earn Works
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-navy dark:text-white">
            From Local Skill to Verified Income — Transparently
          </h1>
          <p className="mt-3 text-base text-slatetext dark:text-slate-400">
            Skill2Earn connects verified task posters with skilled individuals for short-term, flexible local work.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <div className="card p-7 space-y-4">
            <h2 className="text-xl font-extrabold text-navy dark:text-white">For Task Providers</h2>
            <ol className="space-y-3 text-sm text-slatetext dark:text-slate-300">
              {[
                'Register as a Task Provider (or Both) and verify your identity.',
                'Create a task with required skills, location, duration, and INR budget.',
                'Publish the task once admin verification is approved.',
                'Compare applicants ranked by our transparent 5-factor matching score.',
                'Accept the best worker and track progress from Assigned to Completed.',
                'Confirm task completion, settle payment directly, and mark payment Completed.',
                'Leave a 5-star review to help build trusted local reputations.',
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="card p-7 space-y-4">
            <h2 className="text-xl font-extrabold text-navy dark:text-white">For Skill Providers</h2>
            <ol className="space-y-3 text-sm text-slatetext dark:text-slate-300">
              {[
                'Register and build your skill profile with experience, portfolio, and availability.',
                'Discover nearby short-term tasks matched to your exact skills and schedule.',
                'See transparent match percentages explaining why each task fits you.',
                'Apply with a personalized pitch and proposed timeline.',
                'Start work when assigned and mark completion when finished.',
                'Track payment status from Pending to Completed in your Earnings dashboard.',
                'Grow verified ratings and reviews for future local opportunities.',
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-accent dark:bg-emerald-950/60">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Rule-Based Matching Formula */}
        <div className="card p-8">
          <div className="flex items-center gap-2 text-primary font-bold text-sm">
            <Sparkles className="h-4 w-4" /> Transparent Rule-Based Skill Matching Formula
          </div>
          <h3 className="mt-2 text-2xl font-extrabold text-navy dark:text-white">
            No Black-Box Magic — Every Match Score Is Explained
          </h3>
          <div className="mt-6 grid gap-4 sm:grid-cols-5">
            {[
              { label: 'Skill Compatibility', weight: '35%', desc: 'Direct & related overlap with required skills' },
              { label: 'Location Fit', weight: '25%', desc: 'Same city/area or remote mode compatibility' },
              { label: 'Availability', weight: '20%', desc: 'Flexible, weekend, or part-time alignment' },
              { label: 'Experience', weight: '10%', desc: 'Beginner, Intermediate, or Expert fit' },
              { label: 'Rating', weight: '10%', desc: 'Verified task completion rating' },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-2xl font-extrabold text-primary">{item.weight}</p>
                <p className="mt-1 text-sm font-bold text-navy dark:text-white">{item.label}</p>
                <p className="mt-1 text-xs text-slatetext dark:text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-6 flex items-start gap-4">
            <ShieldCheck className="h-8 w-8 shrink-0 text-accent" />
            <div>
              <h4 className="text-base font-bold text-navy dark:text-white">Admin-Verified Task Posters</h4>
              <p className="mt-1 text-sm text-slatetext dark:text-slate-400">
                Unverified users can save drafts, but only verified task posters can publish tasks to protect local workers.
              </p>
            </div>
          </div>
          <div className="card p-6 flex items-start gap-4">
            <CreditCard className="h-8 w-8 shrink-0 text-primary" />
            <div>
              <h4 className="text-base font-bold text-navy dark:text-white">Direct Settlement + Status Tracking</h4>
              <p className="mt-1 text-sm text-slatetext dark:text-slate-400">
                Providers and workers settle directly (cash, UPI, bank transfer), while Skill2Earn tracks Pending & Completed payment status logs.
              </p>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link to="/register" className="btn-primary px-6 py-3">
            Join Skill2Earn Today <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
};

export default HowItWorksPage;
