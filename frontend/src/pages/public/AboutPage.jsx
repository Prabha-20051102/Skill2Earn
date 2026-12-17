import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Users, Target, ArrowRight } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';

const AboutPage = () => {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-4">
          <span className="rounded-full bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary">
            About Skill2Earn
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-navy dark:text-white">
            Turning Free Time & Unused Skills Into Real Local Opportunities
          </h1>
          <p className="text-base leading-relaxed text-slatetext dark:text-slate-300">
            Traditional job portals focus on long-term, full-time employment. Skill2Earn bridges the gap for everyday,
            high-value short-term tasks — from a 2-hour electrical repair or restaurant poster design to weekend event
            photography, tutoring, and local delivery assistance.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Target,
              title: 'Hyper-Local Focus',
              desc: 'Designed for real communities, neighborhoods, students, freelancers, and local businesses.',
            },
            {
              icon: ShieldCheck,
              title: 'Safety by Design',
              desc: 'Strict task poster verification, private document handling, role-based access, and audit logging.',
            },
            {
              icon: Users,
              title: 'Dual-Role Flexibility',
              desc: 'Register as a Task Provider, Skill Provider, or Both under a single unified workspace.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card p-6 space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-navy dark:text-white">{item.title}</h2>
                <p className="text-sm text-slatetext dark:text-slate-400">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="card p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-navy dark:text-white">Ready to explore local opportunities?</h3>
            <p className="text-sm text-slatetext dark:text-slate-400">
              Browse open tasks or set up your skill profile in minutes.
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/explore" className="btn-secondary">
              Explore Tasks
            </Link>
            <Link to="/register" className="btn-primary">
              Get Started <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default AboutPage;
