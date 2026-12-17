import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Code2,
  Palette,
  Camera,
  Wrench,
  GraduationCap,
  FileText,
  Truck,
  Megaphone,
  Compass,
  Users,
  IndianRupee,
  ShieldCheck,
  Sparkles,
  Clock,
  CheckCircle2,
  Star,
  ArrowRight,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import TaskCard from '../../components/common/TaskCard';
import Avatar from '../../components/common/Avatar';
import { MatchBadge } from '../../components/common/SkillMatchCard';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import api, { formatINR } from '../../services/api';

const CATEGORIES = [
  { name: 'Technology & IT', icon: Code2, desc: 'Websites, app fixes, tech setup', color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60' },
  { name: 'Graphic Design', icon: Palette, desc: 'Posters, menus, social creatives', color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/60' },
  { name: 'Photography & Video', icon: Camera, desc: 'Events, reels, product shoots', color: 'text-pink-600 bg-pink-50 dark:bg-pink-950/60' },
  { name: 'Home Services', icon: Wrench, desc: 'Electrical, repairs, gardening', color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60' },
  { name: 'Education & Tutoring', icon: GraduationCap, desc: 'Subject coaching, exam prep', color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60' },
  { name: 'Writing & Translation', icon: FileText, desc: 'Brochures, typing, translation', color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/60' },
  { name: 'Delivery & Assistance', icon: Truck, desc: 'Local pickups, event errands', color: 'text-orange-600 bg-orange-50 dark:bg-orange-950/60' },
  { name: 'Digital Marketing', icon: Megaphone, desc: 'Instagram, ads, local SEO', color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/60' },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [tasks, setTasks] = useState([]);
  const [talent, setTalent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadShowcase = async () => {
      try {
        const [taskRes, talentRes] = await Promise.all([
          api.get('/tasks?sort=recent'),
          api.get('/profiles/talent'),
        ]);
        setTasks((taskRes.data.tasks || []).slice(0, 3));
        setTalent((talentRes.data.professionals || []).slice(0, 4));
      } catch {
        // Handle silently on landing
      } finally {
        setLoading(false);
      }
    };
    loadShowcase();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (locationQuery.trim()) params.set('location', locationQuery.trim());
    navigate(`/explore?${params.toString()}`);
  };

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white py-16 sm:py-20 lg:py-24 dark:bg-slate-950">
        <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-0 h-96 w-96 rounded-full bg-secondary/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold text-primary dark:bg-primary/15 dark:text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                Local Skill-to-Work Marketplace · Verified Posters & Transparent Matching
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-navy sm:text-5xl lg:text-[54px] lg:leading-[1.1] dark:text-white">
                Your Skills Have Value.{' '}
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Start Earning Today.
                </span>
              </h1>

              <p className="max-w-2xl text-base sm:text-lg text-slatetext dark:text-slate-300">
                Discover local opportunities, connect with people who need your skills, and turn your free time into income.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="card p-2 sm:p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-card-hover"
              >
                <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                  <Search className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by skill or task (e.g. Poster, Electrician, React)"
                    className="w-full bg-transparent text-sm text-navy placeholder-slate-400 focus:outline-none dark:text-white"
                  />
                </div>
                <div className="hidden sm:block h-7 w-px bg-slate-200 dark:bg-slate-700" />
                <div className="flex items-center gap-2 px-3 py-2 sm:w-48">
                  <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                  <select
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    className="w-full bg-transparent text-sm text-navy focus:outline-none dark:text-white dark:bg-slate-900"
                  >
                    <option value="">All Locations</option>
                    <option value="Hubli">Hubli, Karnataka</option>
                    <option value="Bengaluru">Bengaluru, Karnataka</option>
                    <option value="Pune">Pune, Maharashtra</option>
                    <option value="Dharwad">Dharwad, Karnataka</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary whitespace-nowrap py-3 px-5">
                  Find Opportunities
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/register?type=skill_provider" className="btn-secondary">
                  Become a Skill Provider
                </Link>
                <Link to="/dashboard/post-task" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                  Need help with a task? Post a Task <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Hero Collaboration Illustration */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl border border-slate-200/80 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/80 p-6 shadow-card-hover dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40">
                <svg viewBox="0 0 420 320" className="w-full h-auto" aria-label="People collaborating on local skills">
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#5145E5" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>
                  </defs>
                  <rect x="20" y="24" width="380" height="272" rx="22" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
                  <rect x="42" y="46" width="160" height="106" rx="14" fill="#F8FAFC" stroke="#E2E8F0" />
                  <circle cx="76" cy="84" r="18" fill="url(#g1)" opacity="0.18" />
                  <circle cx="76" cy="80" r="9" fill="#5145E5" />
                  <path d="M61 105c3-9 27-9 30 0" fill="#5145E5" />
                  <rect x="106" y="72" width="76" height="10" rx="5" fill="#172033" opacity="0.85" />
                  <rect x="106" y="90" width="54" height="8" rx="4" fill="#64748B" opacity="0.5" />
                  <rect x="56" y="122" width="72" height="18" rx="9" fill="#10B981" opacity="0.15" />
                  <text x="92" y="135" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#059669">95% Match</text>

                  <rect x="218" y="46" width="160" height="106" rx="14" fill="#F8FAFC" stroke="#E2E8F0" />
                  <circle cx="252" cy="84" r="18" fill="#10B981" opacity="0.18" />
                  <circle cx="252" cy="80" r="9" fill="#10B981" />
                  <path d="M237 105c3-9 27-9 30 0" fill="#10B981" />
                  <rect x="282" y="72" width="78" height="10" rx="5" fill="#172033" opacity="0.85" />
                  <rect x="282" y="90" width="58" height="8" rx="4" fill="#64748B" opacity="0.5" />
                  <rect x="232" y="122" width="88" height="18" rx="9" fill="#5145E5" opacity="0.12" />
                  <text x="276" y="135" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#5145E5">Verified Poster</text>

                  <rect x="42" y="170" width="336" height="104" rx="16" fill="url(#g1)" />
                  <text x="64" y="202" fontSize="13" fontWeight="700" fill="#FFFFFF">Restaurant Weekend Poster · Hubli</text>
                  <text x="64" y="222" fontSize="10.5" fill="#E0E7FF">Graphic Design · Est. 2 Hours · Budget ₹500</text>
                  <rect x="64" y="238" width="112" height="22" rx="11" fill="#FFFFFF" />
                  <text x="120" y="253" textAnchor="middle" fontSize="10" fontWeight="700" fill="#5145E5">Apply &amp; Connect</text>
                  <rect x="188" y="238" width="124" height="22" rx="11" fill="#10B981" />
                  <text x="250" y="253" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">Payment Tracked</text>
                </svg>

                <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-2 font-semibold text-navy dark:text-white">
                    <ShieldCheck className="h-4 w-4 text-accent" />
                    Rule-Based Transparent Skill Matching
                  </div>
                  <span className="font-bold text-primary">5 Weighted Factors</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="py-16 bg-surface dark:bg-slate-950/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white">
                Popular Skill Categories
              </h2>
              <p className="mt-1 text-sm text-slatetext dark:text-slate-400">
                Explore short-term local tasks across 8 high-demand categories.
              </p>
            </div>
            <Link to="/explore" className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1">
              View all tasks <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.name}
                  onClick={() => navigate(`/explore?category=${encodeURIComponent(cat.name)}`)}
                  className="card group p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card-hover"
                >
                  <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${cat.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy group-hover:text-primary dark:text-white">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-xs text-slatetext dark:text-slate-400">{cat.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Simple Workflow</span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy dark:text-white">
              How Skill2Earn Works
            </h2>
            <p className="mt-2 text-sm text-slatetext dark:text-slate-400">
              Turn free hours into meaningful local income in three transparent steps.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Discover',
                subtitle: 'Find local tasks',
                desc: 'Browse short-term opportunities filtered by your city, skills, duration, and budget in INR.',
                icon: Compass,
              },
              {
                step: '02',
                title: 'Connect',
                subtitle: 'Match with suitable people',
                desc: 'Our transparent 5-factor skill matcher pairs verified task posters with best-fit local talent.',
                icon: Users,
              },
              {
                step: '03',
                title: 'Earn',
                subtitle: 'Complete work and build your reputation',
                desc: 'Track task milestones, confirm direct payment status, and grow verified ratings and reviews.',
                icon: IndianRupee,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="card relative p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="text-2xl font-extrabold text-slate-200 dark:text-slate-800">{item.step}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-navy dark:text-white">
                    {item.title} — <span className="text-primary">{item.subtitle}</span>
                  </h3>
                  <p className="mt-2 text-sm text-slatetext dark:text-slate-400">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Tasks */}
      <section className="py-16 bg-surface dark:bg-slate-950/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white">Featured Tasks</h2>
              <p className="mt-1 text-sm text-slatetext dark:text-slate-400">
                Live short-term opportunities posted by verified local task providers.
              </p>
            </div>
            <Link to="/explore" className="btn-secondary">
              Explore All Tasks
            </Link>
          </div>

          <div className="mt-8">
            {loading ? (
              <CardSkeleton count={3} />
            ) : tasks.length === 0 ? (
              <div className="card p-10 text-center space-y-3">
                <p className="text-base font-bold text-navy dark:text-white">No open tasks posted yet</p>
                <p className="text-sm text-slatetext dark:text-slate-400">
                  Register as a verified Task Provider to publish the first local opportunity.
                </p>
                <Link to="/dashboard/post-task" className="btn-primary inline-flex">
                  Post a Task
                </Link>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {tasks.map((t) => (
                  <TaskCard key={t._id} task={t} showMatch={Boolean(t.match)} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured Professionals */}
      <section className="py-16 bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white">
                Featured Local Professionals
              </h2>
              <p className="mt-1 text-sm text-slatetext dark:text-slate-400">
                Registered skill providers ready for short-term local collaboration.
              </p>
            </div>
            <Link to="/talent" className="btn-secondary">
              Find Talent
            </Link>
          </div>

          {talent.length === 0 ? (
            <div className="card mt-8 p-10 text-center space-y-3">
              <p className="text-base font-bold text-navy dark:text-white">No skill providers registered yet</p>
              <p className="text-sm text-slatetext dark:text-slate-400">
                Create your Skill Provider profile and submit your proof of work to appear here.
              </p>
              <Link to="/register?type=skill_provider" className="btn-primary inline-flex">
                Become a Skill Provider
              </Link>
            </div>
          ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {talent.map((pro) => {
              const u = pro.user || {};
              return (
                <Link
                  key={pro._id}
                  to={`/profile/${u._id}`}
                  className="card group p-5 transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
                >
                  <div className="flex items-start justify-between gap-2">
                    <Avatar src={u.avatarUrl} name={u.fullName} size="lg" />
                    <div className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {u.averageRating ? u.averageRating.toFixed(1) : 'New'}
                    </div>
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-navy group-hover:text-primary dark:text-white">
                    {u.fullName}
                  </h3>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slatetext dark:text-slate-400">
                    {pro.headline || 'Skilled Local Provider'}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {(pro.skills || []).slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slatetext dark:border-slate-800 dark:text-slate-400 space-y-1">
                    <p className="flex items-center justify-between">
                      <span>Location:</span>
                      <span className="font-semibold text-navy dark:text-slate-200">{pro.preferredLocation || u.location}</span>
                    </p>
                    <p className="flex items-center justify-between">
                      <span>Experience:</span>
                      <span className="font-semibold text-navy dark:text-slate-200">
                        {pro.experienceLevel} ({pro.experienceYears} yrs)
                      </span>
                    </p>
                    <p className="flex items-center justify-between">
                      <span>Availability:</span>
                      <span className="font-semibold text-accent">{pro.availability}</span>
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
          )}
        </div>
      </section>

      {/* Trust & Safety Section (No fabricated real-world statistics) */}
      <section className="py-16 bg-surface dark:bg-slate-950/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="card p-8 sm:p-10">
            <div className="grid gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-accent dark:bg-emerald-950/60">
                  <ShieldCheck className="h-4 w-4" /> Trust & Safety First
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white">
                  Designed for Local Accountability & Transparency
                </h2>
                <p className="text-sm text-slatetext dark:text-slate-400">
                  Every task poster and skill provider goes through admin verification before publishing live tasks or applying for work, while both parties track milestones and payment statuses transparently.
                </p>
              </div>

              <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
                {[
                  { title: 'Verified Task Posters', desc: 'Admins review poster identity & documents before tasks can be published publicly.' },
                  { title: 'Local Opportunities', desc: 'Discover nearby short-term gigs in Hubli, Bengaluru, Pune, or remote work.' },
                  { title: 'Flexible Work', desc: 'Pick 2-hour, weekend, or part-time tasks that fit your personal schedule.' },
                  { title: 'Skill-Based Matching', desc: 'Transparent weighted formula (35% skill, 25% location, 20% availability, 10% exp, 10% rating).' },
                  { title: 'Transparent Payment Tracking', desc: 'Clear Pending and Completed status logs for direct provider-to-worker settlement.' },
                  { title: 'Dispute & Safety Controls', desc: 'Built-in reporting, suspicious activity flagging, and complete admin audit trails.' },
                ].map((item) => (
                  <div key={item.title} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-2 font-bold text-sm text-navy dark:text-white">
                      <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                      {item.title}
                    </div>
                    <p className="mt-1.5 text-xs text-slatetext dark:text-slate-400">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 bg-gradient-to-br from-primary to-secondary text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Your Next Opportunity Is Just One Skill Away.
          </h2>
          <p className="mt-3 text-base text-indigo-100">
            Join Skill2Earn as a Task Provider, Skill Provider, or Both — and start collaborating locally.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-primary shadow-lg transition-transform hover:scale-[1.02]"
            >
              Get Started Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm hover:bg-white/20"
            >
              Explore Tasks
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default LandingPage;
