import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Scale, IndianRupee, UserCheck, ArrowLeft } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';

const TermsPage = () => {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Link to="/register" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slatetext hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> Back to Registration
          </Link>
          <h1 className="mt-3 text-3xl font-extrabold text-navy dark:text-white">
            Skill2Earn Terms &amp; Conditions
          </h1>
          <p className="mt-1 text-sm text-slatetext dark:text-slate-400">
            Version 1.0 · Binding Agreement for All Task Providers (Posters) and Skill Providers
          </p>
        </div>

        <div className="card border-rose-200 bg-rose-50/70 p-5 flex items-start gap-3 text-sm text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
          <ShieldAlert className="h-5 w-5 shrink-0 text-danger mt-0.5" />
          <div>
            <p className="font-bold">Zero-Tolerance Payment Fraud &amp; Conduct Policy</p>
            <p className="mt-1 text-xs leading-relaxed">
              Every Task Provider and Skill Provider must strictly follow these terms upon account creation. Violations result in double-amount financial liability, permanent account/phone blocking, and formal police case escalation.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <section className="card p-6 space-y-3">
            <div className="flex items-center gap-2.5 text-primary font-bold">
              <IndianRupee className="h-5 w-5" />
              <h2 className="text-lg text-navy dark:text-white">
                1. Payment Obligations &amp; Double (2×) Penalty for Non-Payment
              </h2>
            </div>
            <ul className="list-disc pl-5 space-y-2 text-sm text-slatetext dark:text-slate-300">
              <li>
                Task Providers must pay the full agreed task budget directly to the Skill Provider promptly upon task completion.
              </li>
              <li>
                Marking a payment as &ldquo;Sent&rdquo; or claiming settlement without actually transferring funds is strictly treated as <strong>payment fraud</strong>.
              </li>
              <li>
                <strong>Double Amount Penalty:</strong> If there is any payment default or non-payment issue caused by the Task Provider (or fraudulent payment dispute), the defaulting person who has not paid is legally obligated to pay <strong>double (2×) the agreed task amount</strong> as penalty fees.
              </li>
              <li>
                <strong>Police Case &amp; Permanent Block:</strong> In any verified case of non-payment or payment fraud, Skill2Earn will permanently block the offender&apos;s phone number and account, share verified identity records with authorities, and a <strong>formal police case will be filed</strong>.
              </li>
            </ul>
          </section>

          <section className="card p-6 space-y-3">
            <div className="flex items-center gap-2.5 text-danger font-bold">
              <Scale className="h-5 w-5" />
              <h2 className="text-lg text-navy dark:text-white">
                2. Inappropriate Behaviour, Police Case &amp; Legal Punishment Compliance
              </h2>
            </div>
            <ul className="list-disc pl-5 space-y-2 text-sm text-slatetext dark:text-slate-300">
              <li>
                Both Task Providers and Skill Providers must maintain respectful, safe, and professional conduct at all times (both online in messaging and offline at on-site work locations).
              </li>
              <li>
                Any <strong>inappropriate behaviour</strong> — including harassment, verbal or physical abuse, threats, discrimination, intimidation, fraudulent impersonation, or unsafe conduct — is strictly prohibited.
              </li>
              <li>
                <strong>Police Case Escalation:</strong> In case of any inappropriate behaviour by either a Task Provider or Skill Provider, a <strong>formal police case will be filed</strong> against the offending party, alongside immediate account suspension and phone number blacklisting.
              </li>
              <li>
                <strong>Mandatory Acceptance of Punishment:</strong> By creating an account, all users agree that in the event of a reported violation or police case, they must cooperate fully with law enforcement and Skill2Earn moderation, and <strong>accept and obey any legal action, fine, or punishment</strong> imposed under applicable law.
              </li>
            </ul>
          </section>

          <section className="card p-6 space-y-3">
            <div className="flex items-center gap-2.5 text-accent font-bold">
              <UserCheck className="h-5 w-5" />
              <h2 className="text-lg text-navy dark:text-white">
                3. Account Verification, Honesty &amp; Role Responsibilities
              </h2>
            </div>
            <ul className="list-disc pl-5 space-y-2 text-sm text-slatetext dark:text-slate-300">
              <li>
                <strong>Task Providers:</strong> Must submit genuine identity verification before publishing public tasks and must provide accurate task scope, location, and budget details.
              </li>
              <li>
                <strong>Skill Providers:</strong> Must submit genuine identity documents and authentic Proof of Work samples before applying to tasks, and must complete accepted work honestly within agreed timelines.
              </li>
              <li>
                Submitting forged documents, fake Proof of Work, or duplicate accounts using blocked phone numbers is grounds for immediate termination and legal reporting.
              </li>
            </ul>
          </section>
        </div>

        <div className="text-center">
          <Link to="/register" className="btn-primary px-6 py-3">
            Return to Account Registration
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
};

export default TermsPage;
