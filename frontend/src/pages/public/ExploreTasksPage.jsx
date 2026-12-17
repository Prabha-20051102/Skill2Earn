import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import TaskCard from '../../components/common/TaskCard';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = [
  'All',
  'Technology & IT',
  'Graphic Design',
  'Photography & Video',
  'Home Services',
  'Education & Tutoring',
  'Writing & Translation',
  'Delivery & Assistance',
  'Digital Marketing',
];

const ExploreTasksPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    skill: searchParams.get('skill') || '',
    category: searchParams.get('category') || 'All',
    location: searchParams.get('location') || '',
    minBudget: '',
    maxBudget: '',
    experience: 'All',
    duration: 'All',
    workMode: 'All',
    postedWithin: 'all',
    sort: 'recent',
  });

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v && v !== 'All' && v !== 'all') params.set(k, v);
      });
      const { data } = await api.get(`/tasks?${params.toString()}`);
      setTasks(data.tasks || []);
    } catch {
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleReset = () => {
    setFilters({
      search: '',
      skill: '',
      category: 'All',
      location: '',
      minBudget: '',
      maxBudget: '',
      experience: 'All',
      duration: 'All',
      workMode: 'All',
      postedWithin: 'all',
      sort: 'recent',
    });
    setSearchParams({});
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-navy dark:text-white">Explore Local Tasks</h1>
            <p className="mt-1 text-sm text-slatetext dark:text-slate-400">
              {user
                ? 'Showing live tasks with personalized rule-based skill match percentages.'
                : 'Log in as a Skill Provider to view personalized skill match percentages for every task.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slatetext">Sort:</label>
            <select
              value={filters.sort}
              onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
              className="input-field w-44 py-2"
            >
              <option value="recent">Recently posted</option>
              <option value="relevant">Most relevant</option>
              <option value="highest_budget">Highest budget</option>
              {user && <option value="best_match">Best match</option>}
            </select>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="card mt-6 p-5 space-y-4">
          <div className="grid gap-3 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by task title or keyword..."
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                className="input-field pl-10"
              />
            </div>
            <input
              type="text"
              placeholder="Filter by skill (e.g. Canva, React)"
              value={filters.skill}
              onChange={(e) => setFilters((f) => ({ ...f, skill: e.target.value }))}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Location (e.g. Hubli, Pune)"
              value={filters.location}
              onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-6">
            <select
              value={filters.category}
              onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
              className="input-field md:col-span-2"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Categories' : c}
                </option>
              ))}
            </select>

            <select
              value={filters.workMode}
              onChange={(e) => setFilters((f) => ({ ...f, workMode: e.target.value }))}
              className="input-field"
            >
              <option value="All">All Work Modes</option>
              <option value="On-site">On-site</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
            </select>

            <select
              value={filters.experience}
              onChange={(e) => setFilters((f) => ({ ...f, experience: e.target.value }))}
              className="input-field"
            >
              <option value="All">Any Experience</option>
              <option value="Any">Any Level</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Expert">Expert</option>
            </select>

            <select
              value={filters.duration}
              onChange={(e) => setFilters((f) => ({ ...f, duration: e.target.value }))}
              className="input-field"
            >
              <option value="All">Any Duration</option>
              <option value="Under 2 hours">Under 2 hours</option>
              <option value="Half day">Half day</option>
              <option value="1-2 days">1-2 days</option>
              <option value="3-7 days">3-7 days</option>
              <option value="1+ week">1+ week</option>
            </select>

            <select
              value={filters.postedWithin}
              onChange={(e) => setFilters((f) => ({ ...f, postedWithin: e.target.value }))}
              className="input-field"
            >
              <option value="all">Any Posted Date</option>
              <option value="24h">Last 24 hours</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slatetext">Budget (₹):</span>
              <input
                type="number"
                placeholder="Min"
                value={filters.minBudget}
                onChange={(e) => setFilters((f) => ({ ...f, minBudget: e.target.value }))}
                className="input-field w-28 py-1.5"
              />
              <span className="text-slate-400">–</span>
              <input
                type="number"
                placeholder="Max"
                value={filters.maxBudget}
                onChange={(e) => setFilters((f) => ({ ...f, maxBudget: e.target.value }))}
                className="input-field w-28 py-1.5"
              />
            </div>

            <button onClick={handleReset} className="inline-flex items-center gap-1 text-xs font-semibold text-slatetext hover:text-primary">
              <X className="h-3.5 w-3.5" /> Reset Filters
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between text-xs font-semibold text-slatetext">
            <span>{tasks.length} open task(s) found</span>
          </div>

          {loading ? (
            <CardSkeleton count={6} />
          ) : tasks.length === 0 ? (
            <EmptyState
              icon={SlidersHorizontal}
              title="No matching tasks found"
              description="Try broadening your search filters, clearing the location filter, or checking another category."
              action={
                <button onClick={handleReset} className="btn-primary">
                  Clear All Filters
                </button>
              }
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {tasks.map((task) => (
                <TaskCard key={task._id} task={task} showMatch={Boolean(task.match)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
};

export default ExploreTasksPage;
