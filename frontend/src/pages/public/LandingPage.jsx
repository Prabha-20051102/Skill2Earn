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
  CheckCircle2,
  Star,
  ArrowRight,
  Zap,
  Award,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import TaskCard from '../../components/common/TaskCard';
import Avatar from '../../components/common/Avatar';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import api from '../../services/api';

const CATEGORIES = [
  {
    name: 'Technology & IT',
    icon: Code2,
    desc: 'Websites, app fixes, tech setup',
    color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-300',
    ring: 'hover:border-indigo-400/60',
  },
  {
    name: 'Graphic Design',
    icon: Palette,
    desc: 'Posters, menus, social creatives',
    color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/60 dark:text-violet-300',
    ring: 'hover:border-violet-400/60',
  },
  {
    name: 'Photography & Video',
    icon: Camera,
    desc: 'Events, reels, product shoots',
    color: 'text-pink-600 bg-pink-50 dark:bg-pink-950/60 dark:text-pink-300',
    ring: 'hover:border-pink-400/60',
  },
  {
    name: 'Home Services',
    icon: Wrench,
    desc: 'Electrical, repairs, gardening',
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300',
    ring: 'hover:border-amber-400/60',
  },
  {
    name: 'Education & Tutoring',
    icon: GraduationCap,
    desc: 'Subject coaching, exam prep',
    color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300',
    ring: 'hover:border-emerald-400/60',
  },
  {
    name: 'Writing & Translation',
    icon: FileText,
    desc: 'Brochures, typing, translation',
    color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/60 dark:text-sky-300',
    ring: 'hover:border-sky-400/60',
  },
  {
    name: 'Delivery & Assistance',
    icon: Truck,
    desc: 'Local pickups, event errands',
    color: 'text-orange-600 bg-orange-50 dark:bg-orange-950/60 dark:text-orange-300',
    ring: 'hover:border-orange-400/60',
  },
  {
    name: 'Digital Marketing',
    icon: Megaphone,
    desc: 'Instagram, ads, local SEO',
    color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/60 dark:text-teal-300',
    ring: 'hover:border-teal-400/60',
  },
];

const LOCAL_TASK_TICKER = [
  { icon: Palette, label: 'Restaurant Poster Design', meta: '2 hrs · Design' },
  { icon: Wrench, label: 'Home Electrician Visit', meta: '2 hrs · On-site' },
  { icon: Camera, label: 'Event Highlight Reel', meta: '4 hrs · Video' },
  { icon: Code2, label: 'Clinic Landing Website', meta: '2 days · Remote' },
  { icon: GraduationCap, label: 'Class 10 Math Revision', meta: 'Weekend · Hybrid' },
  { icon: FileText, label: 'Brochure Translation', meta: '1 day · Remote' },
  { icon: Truck, label: 'Local Pickup Assistance', meta: '3 hrs · Local' },
  { icon: Megaphone, label: 'Instagram Campaign Setup', meta: '2 days · Digital' },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Discover',
    subtitle: 'Find local tasks',
    desc: 'Browse short-term opportunities filtered by your city, skills, duration, and INR budget.',
    highlight: 'Smart filters by location, work mode, duration & INR budget.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Connect',
    subtitle: 'Match with verified people',
    desc: 'Our transparent 5-factor skill matcher pairs verified task posters with verified skill providers.',
    highlight: 'Skills 35% · Location 25% · Availability 20% · Experience 10% · Rating 10%',
    icon: Users,
  },
  {
    step: '03',
    title: 'Earn',
    subtitle: 'Complete work & confirm payment',
    desc: 'Track milestones, confirm direct payment receipt as a Skill Provider, and grow verified reviews.',
    highlight: 'Worker-confirmed payment status & fraud protection built in.',
    icon: IndianRupee,
  },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [tasks, setTasks] = useState([]);
  const [talent, setTalent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState(0);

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

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % WORKFLOW_STEPS.length);
    }, 4500);
    return () => clearInterval(timer);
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
      <section className="relative overflow-hidden bg-white py-14 sm:py-20 lg:py-24 dark:bg-slate-950">
        {/* Subtle animated ambient background */}
        <div className="pointer-events-none absolute inset-0 bg-hero-grid opacity-70" />
        <div className="pointer-events-none absolute -top-28 right-8 h-96 w-96 rounded-full bg-primary/15 blur-3xl animate-blob-drift" />
        <div className="pointer-events-none absolute -bottom-28 left-8 h-96 w-96 rounded-full bg-secondary/15 blur-3xl animate-blob-drift" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy & Search */}
            <div className="lg:col-span-6 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold text-primary backdrop-blur-sm dark:bg-primary/15 dark:text-indigo-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-accent animate-pulse-ring" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
                Local Skill-to-Work Platform · Verified Posters &amp; Workers
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-navy sm:text-5xl lg:text-[54px] lg:leading-[1.08] dark:text-white">
                Your Skills Have Value.{' '}
                <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                  Start Earning Today.
                </span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-slatetext dark:text-slate-300">
                Discover local opportunities, connect with verified people who need your skills, and turn your free time into income.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="card p-2 sm:p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-card-hover transition-all focus-within:ring-2 focus-within:ring-primary/30"
              >
                <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                  <Search className="h-4 w-4 shrink-0 text-primary" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search skill or task (Poster, Electrician, React)"
                    className="w-full bg-transparent text-sm text-navy placeholder-slate-400 focus:outline-none dark:text-white"
                  />
                </div>
                <div className="hidden sm:block h-7 w-px bg-slate-200 dark:bg-slate-700" />
                <div className="flex items-center gap-2 px-3 py-2 sm:w-44">
                  <MapPin className="h-4 w-4 shrink-0 text-secondary" />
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
                <button type="submit" className="btn-primary whitespace-nowrap py-3 px-5 shadow-md hover:scale-[1.02]">
                  Find Opportunities
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/register?type=skill_provider"
                  className="btn-secondary hover:-translate-y-0.5 hover:border-primary/40"
                >
                  <Zap className="h-4 w-4 text-primary" />
                  Become a Skill Provider
                </Link>
                <Link
                  to="/dashboard/post-task"
                  className="group inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline dark:text-indigo-300"
                >
                  Need help with a task? Post a Task
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* Right Visual Photo + Floating Animated Cards */}
            <div className="lg:col-span-6 animate-fade-up" style={{ animationDelay: '120ms' }}>
              <div className="relative mx-auto max-w-xl">
                {/* Glow backdrop behind image */}
                <div className="absolute -inset-3 rounded-[32px] bg-gradient-to-tr from-primary/25 via-secondary/20 to-accent/25 blur-2xl opacity-75" />

                <div className="relative overflow-hidden rounded-[28px] border border-slate-200/90 bg-white p-2.5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                  <div className="relative overflow-hidden rounded-[22px]">
                    <img
                      src="/images/hero-collab.jpg"
                      alt="Local designer, cafe owner, and photographer collaborating on Skill2Earn"
                      className="h-[320px] sm:h-[380px] w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-navy/10 to-transparent" />

                    {/* Bottom inside overlay pill */}
                    <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/20 bg-slate-900/75 px-4 py-3 text-white backdrop-blur-md">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/20 text-emerald-300">
                          <ShieldCheck className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold">Verified Local Collaboration</p>
                          <p className="text-[11px] text-slate-300">ID + Proof of Work Verified</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-indigo-200">
                        5-Factor Matching
                      </span>
                    </div>
                  </div>
                </div>

                {/* Floating Animated Card 1: Top Left */}
                <div className="hidden sm:flex absolute -left-6 top-6 items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md animate-float dark:border-slate-700 dark:bg-slate-900/95">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-accent dark:bg-emerald-950/70">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-navy dark:text-white">95% Skill Match</p>
                    <p className="text-[11px] text-slatetext dark:text-slate-400">Skills · City · Availability</p>
                  </div>
                </div>

                {/* Floating Animated Card 2: Top Right */}
                <div className="hidden sm:flex absolute -right-4 top-20 items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md animate-float-delayed dark:border-slate-700 dark:bg-slate-900/95">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-primary/25 dark:text-indigo-300">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-navy dark:text-white">Worker-Confirmed Pay</p>
                    <p className="text-[11px] text-slatetext dark:text-slate-400">Transparent &amp; Protected</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Animated Scrolling Ticker of Short-Term Local Tasks */}
          <div className="mt-14 overflow-hidden rounded-2xl border border-slate-200/80 bg-surface/80 py-3 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="marquee-track flex w-max animate-marquee gap-4 px-4">
              {[...LOCAL_TASK_TICKER, ...LOCAL_TASK_TICKER].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => navigate(`/explore?search=${encodeURIComponent(item.label.split(' ')[0])}`)}
                    className="inline-flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white px-4 py-2 text-xs shadow-sm transition-colors hover:border-primary/40 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <Icon className="h-4 w-4 text-primary shrink-0" />
                    <span className="font-bold text-navy dark:text-white">{item.label}</span>
                    <span className="text-slatetext dark:text-slate-400">· {item.meta}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="py-16 bg-surface dark:bg-slate-950/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Explore By Skill</span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-navy dark:text-white">
                Popular Skill Categories
              </h2>
              <p className="mt-1 text-sm text-slatetext dark:text-slate-400">
                Explore short-term local tasks across 8 high-demand categories.
              </p>
            </div>
            <Link to="/explore" className="group text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1">
              View all tasks <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.name}
                  onClick={() => navigate(`/explore?category=${encodeURIComponent(cat.name)}`)}
                  className={`card group p-5 text-left transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-hover ${cat.ring}`}
                >
                  <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${cat.color}`}>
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

      {/* Interactive How It Works + Studio Visual */}
      <section className="py-16 bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                <Award className="h-3.5 w-3.5" /> Simple 3-Step Workflow
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white">
                How Skill2Earn Works
              </h2>
              <p className="text-sm text-slatetext dark:text-slate-400">
                Turn free hours into meaningful local income with transparent matching, proof-of-work verification, and protected payments.
              </p>

              <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 shadow-card-hover dark:border-slate-800">
                <img
                  src="/images/local-skills.jpg"
                  alt="Modern freelancer studio setup for design, photography, and development tasks"
                  className="h-64 w-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/75 via-transparent to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 text-white">
                  <p className="text-xs font-bold text-emerald-300">Active Step {WORKFLOW_STEPS[activeStep].step}</p>
                  <p className="text-sm font-bold">{WORKFLOW_STEPS[activeStep].highlight}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {WORKFLOW_STEPS.map((item, idx) => {
                const Icon = item.icon;
                const isActive = activeStep === idx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    onMouseEnter={() => setActiveStep(idx)}
                    className={`w-full text-left card p-5 sm:p-6 transition-all duration-300 ${
                      isActive
                        ? 'border-primary/60 bg-primary/[0.03] shadow-card-hover -translate-x-1 dark:bg-primary/10'
                        : 'hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-colors ${
                          isActive
                            ? 'bg-primary text-white shadow-md'
                            : 'bg-primary/10 text-primary'
                        }`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-bold text-navy dark:text-white">
                            {item.title} — <span className="text-primary">{item.subtitle}</span>
                          </h3>
                          <span className="text-xl font-extrabold text-slate-300 dark:text-slate-700">
                            {item.step}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-slatetext dark:text-slate-400">{item.desc}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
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
                    className="card group p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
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

      {/* Trust & Safety Section with 3D Shield Illustration */}
      <section className="py-16 bg-surface dark:bg-slate-950/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="card overflow-hidden p-8 sm:p-10">
            <div className="grid gap-10 lg:grid-cols-12 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-accent dark:bg-emerald-950/60">
                  <ShieldCheck className="h-4 w-4" /> Trust &amp; Safety First
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white">
                  Built for Local Accountability &amp; Worker Protection
                </h2>
                <p className="text-sm text-slatetext dark:text-slate-400">
                  Both Task Posters and Skill Providers verify their identity (with Proof of Work), while Skill Providers confirm payment receipt and can escalate non-payment fraud directly to Admins.
                </p>

                <div className="relative mx-auto max-w-sm pt-2">
                  <img
                    src="/images/trust-safety.jpg"
                    alt="3D verification shield, skill matching network, and payment confirmation illustration"
                    className="w-full rounded-2xl border border-slate-100 shadow-card animate-float dark:border-slate-800"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
                {[
                  {
                    title: 'Verified Task Posters',
                    desc: 'Admins verify poster identity & documents before tasks can be published publicly.',
                  },
                  {
                    title: 'Verified Skill Providers',
                    desc: 'Workers submit ID and Proof of Work samples before applying to local tasks.',
                  },
                  {
                    title: 'Skill-Based Matching',
                    desc: 'Transparent weighted formula (35% skill, 25% location, 20% availability, 10% exp, 10% rating).',
                  },
                  {
                    title: 'Worker-Confirmed Payments',
                    desc: 'Only the Skill Provider confirms payment receipt as Completed after direct settlement.',
                  },
                  {
                    title: 'Fraud Escalation & Blocking',
                    desc: 'Raise non-payment alerts directly to Admins and block fraudulent phone numbers platform-wide.',
                  },
                  {
                    title: 'Flexible Local Opportunities',
                    desc: 'Discover nearby 2-hour, weekend, or remote gigs tailored to your schedule.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-white dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/80"
                  >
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
      <section className="relative overflow-hidden py-16 bg-gradient-to-br from-primary via-indigo-600 to-secondary text-white">
        <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-white/10 blur-3xl animate-blob-drift" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl animate-blob-drift" />

        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Your Next Opportunity Is Just One Skill Away.
          </h2>
          <p className="mt-3 text-base text-indigo-100">
            Join Skill2Earn as a Task Provider, Skill Provider, or Both — and start collaborating locally.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-primary shadow-lg transition-transform hover:scale-105"
            >
              Get Started Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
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
