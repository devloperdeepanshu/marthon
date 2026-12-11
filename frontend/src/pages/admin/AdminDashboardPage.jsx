import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import {
  Activity,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  Eye,
  FileText,
  MapPin,
  RefreshCw,
  TrendingUp,
  UserCheck,
  Users
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminApi } from '../../services/api';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useToast } from '../../hooks/useToast';
import { SkeletonBlock } from '../../components/LoadingSkeleton';

const StatCard = ({ title, value, subtitle, icon: Icon, accent = 'bg-maroon-700 text-white' }) => (
  <div className="bg-white rounded-2xl p-3.5 sm:p-5 border border-maroon-200/80 shadow-maroon-sm flex items-start justify-between gap-2 sm:gap-3">
    <div className="min-w-0">
      <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-maroon-500 truncate">
        {title}
      </p>
      <p className="font-display text-2xl sm:text-3xl font-bold text-maroon-950 mt-1 sm:mt-1.5 tabular-nums">
        {value}
      </p>
      {subtitle && <p className="text-[11px] sm:text-xs text-maroon-600/80 mt-0.5 sm:mt-1 truncate">{subtitle}</p>}
    </div>
    <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
    </div>
  </div>
);

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { toast } = useToast();

  usePageMeta('Admin Dashboard — Marathon', 'Live registration and visitor analytics overview.');

  const loadDashboard = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const data = await adminApi.getDashboard();
      setStats(data.stats);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard(false);
  }, [loadDashboard]);

  const maxTrendValue = stats?.trendSeries?.length
    ? Math.max(1, ...stats.trendSeries.map((d) => Math.max(d.visits, d.registrations)))
    : 1;

  const totalGender = stats ? stats.maleCount + stats.femaleCount + stats.otherCount : 0;

  return (
    <AdminLayout
      title="Dashboard Overview"
      subtitle="Live MongoDB registration metrics and website visitor analytics"
    >
      <div className="flex items-center justify-between gap-3 mb-6">
        <div className="text-xs sm:text-sm text-maroon-700 font-medium">
          Real-time figures calculated directly from submitted database records.
        </div>
        <button
          type="button"
          onClick={() => loadDashboard(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-maroon-200 text-maroon-800 text-xs sm:text-sm font-semibold hover:bg-maroon-50 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <SkeletonBlock key={n} className="h-32 rounded-2xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <SkeletonBlock className="h-80 lg:col-span-2 rounded-2xl" />
            <SkeletonBlock className="h-80 rounded-2xl" />
          </div>
        </div>
      ) : stats ? (
        <div className="space-y-6">
          {/* Primary Participant Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            <StatCard
              title="Total Registrations"
              value={stats.totalRegistrations.toLocaleString()}
              subtitle="All confirmed entries"
              icon={Users}
            />
            <StatCard
              title="Today's Registrations"
              value={stats.todayRegistrations.toLocaleString()}
              subtitle="Submitted today"
              icon={CalendarCheck}
              accent="bg-emerald-600 text-white"
            />
            <StatCard
              title="Male Participants"
              value={stats.maleCount.toLocaleString()}
              subtitle={
                totalGender > 0
                  ? `${((stats.maleCount / totalGender) * 100).toFixed(0)}% of total`
                  : '0% of total'
              }
              icon={UserCheck}
              accent="bg-maroon-100 text-maroon-800"
            />
            <StatCard
              title="Female Participants"
              value={stats.femaleCount.toLocaleString()}
              subtitle={
                totalGender > 0
                  ? `${((stats.femaleCount / totalGender) * 100).toFixed(0)}% of total`
                  : '0% of total'
              }
              icon={UserCheck}
              accent="bg-blush-300 text-maroon-900"
            />
            <StatCard
              title="Other Gender"
              value={stats.otherCount.toLocaleString()}
              subtitle={
                totalGender > 0
                  ? `${((stats.otherCount / totalGender) * 100).toFixed(0)}% of total`
                  : '0% of total'
              }
              icon={Users}
              accent="bg-amber-100 text-amber-800"
            />
          </div>

          {/* Visitor Analytics Cards */}
          <div className="bg-maroon-900 text-white rounded-3xl p-6 shadow-maroon-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div>
                <h2 className="font-display text-xl font-bold tracking-wide flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blush-300" />
                  <span>Website Visitor Analytics</span>
                </h2>
                <p className="text-xs text-blush-200 mt-0.5">
                  Session-deduplicated visits and registration conversion funnel
                </p>
              </div>
              <span className="self-start sm:self-center px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-blush-200">
                24h Unique Session Deduplication Active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-white/10 border border-white/10 p-4">
                <div className="flex items-center justify-between text-blush-200 text-xs font-semibold">
                  <span>Total Website Visits</span>
                  <Eye className="w-4 h-4" />
                </div>
                <p className="font-display text-3xl font-bold mt-2 tabular-nums">
                  {stats.visitorAnalytics.totalVisits.toLocaleString()}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/10 p-4">
                <div className="flex items-center justify-between text-blush-200 text-xs font-semibold">
                  <span>Registration Page Visits</span>
                  <FileText className="w-4 h-4" />
                </div>
                <p className="font-display text-3xl font-bold mt-2 tabular-nums">
                  {stats.visitorAnalytics.registrationPageVisits.toLocaleString()}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/10 p-4">
                <div className="flex items-center justify-between text-blush-200 text-xs font-semibold">
                  <span>Successful Submissions</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                </div>
                <p className="font-display text-3xl font-bold mt-2 tabular-nums">
                  {stats.visitorAnalytics.successfulSubmissions.toLocaleString()}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/10 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-blush-200 text-xs font-semibold">
                    <TrendingUp className="w-4 h-4 text-blush-300" />
                    <span>Form Conversion</span>
                  </div>
                  <p className="font-display text-3xl font-bold mt-2 tabular-nums">
                    {stats.visitorAnalytics.conversionRate}%
                  </p>
                </div>
                <div className="w-14 h-14 shrink-0">
                  <CircularProgressbar
                    value={Math.min(100, stats.visitorAnalytics.conversionRate || 0)}
                    text={`${Math.round(stats.visitorAnalytics.conversionRate || 0)}%`}
                    strokeWidth={10}
                    styles={buildStyles({
                      textSize: '26px',
                      pathColor: '#F4CFD5',
                      textColor: '#FFFFFF',
                      trailColor: 'rgba(255,255,255,0.16)',
                      strokeLinecap: 'round'
                    })}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 14-Day Activity Chart */}
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-maroon-200/80 shadow-maroon-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                <div>
                  <h3 className="font-display text-lg font-bold text-maroon-950">
                    14-Day Visits & Registrations Trend
                  </h3>
                  <p className="text-xs text-maroon-600">Daily activity across the last two weeks</p>
                </div>
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-maroon-700">
                    <span className="w-3 h-3 rounded-sm bg-blush-400 inline-block" /> Visits
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-maroon-900">
                    <span className="w-3 h-3 rounded-sm bg-maroon-700 inline-block" /> Registrations
                  </span>
                </div>
              </div>

              <div className="h-56 flex items-end gap-1.5 sm:gap-3 pt-4 border-b border-maroon-100 pb-2">
                {stats.trendSeries.map((day) => {
                  const visitHeight = Math.round((day.visits / maxTrendValue) * 100);
                  const regHeight = Math.round((day.registrations / maxTrendValue) * 100);
                  return (
                    <div
                      key={day.date}
                      className="flex-1 h-full flex flex-col items-center justify-end group relative"
                    >
                      {/* Hover Tooltip */}
                      <div className="opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity absolute -top-10 z-10 bg-maroon-950 text-white text-[10px] rounded-lg px-2 py-1 whitespace-nowrap shadow-md">
                        {day.label}: {day.visits} visits, {day.registrations} reg
                      </div>

                      <div className="w-full h-full flex items-end justify-center gap-1">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${Math.max(day.visits > 0 ? 6 : 2, visitHeight)}%` }}
                          transition={{ duration: 0.5 }}
                          className="w-2.5 sm:w-3.5 rounded-t-md bg-blush-400"
                        />
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{
                            height: `${Math.max(day.registrations > 0 ? 6 : 2, regHeight)}%`
                          }}
                          transition={{ duration: 0.55 }}
                          className="w-2.5 sm:w-3.5 rounded-t-md bg-maroon-700"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between text-[10px] text-maroon-500 font-medium mt-2 overflow-x-auto">
                {stats.trendSeries.filter((_, idx) => idx % 2 === 0).map((day) => (
                  <span key={day.date}>{day.label}</span>
                ))}
              </div>
            </div>

            {/* Gender Breakdown Visual */}
            <div className="bg-white rounded-3xl p-6 border border-maroon-200/80 shadow-maroon-sm flex flex-col justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-maroon-950">
                  Gender Distribution
                </h3>
                <p className="text-xs text-maroon-600 mb-5">Breakdown of registered runners</p>
              </div>

              <div className="space-y-4 my-auto">
                {[
                  { label: 'Male', count: stats.maleCount, color: 'bg-maroon-700' },
                  { label: 'Female', count: stats.femaleCount, color: 'bg-rose-400' },
                  { label: 'Other', count: stats.otherCount, color: 'bg-amber-500' }
                ].map((item) => {
                  const pct = totalGender > 0 ? Math.round((item.count / totalGender) * 100) : 0;
                  return (
                    <div key={item.label}>
                      <div className="flex justify-between text-xs font-semibold text-maroon-900 mb-1.5">
                        <span>{item.label}</span>
                        <span>
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-blush-200 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.6 }}
                          className={`h-full rounded-full ${item.color}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 pt-4 border-t border-maroon-100 flex items-center justify-between text-xs text-maroon-600">
                <span>Total Checked-In Dataset</span>
                <span className="font-bold text-maroon-900">{totalGender} Participants</span>
              </div>
            </div>
          </div>

          {/* Category Breakdown (only if categories exist) + Top Cities + Recent Registrations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {stats.categoryStats && stats.categoryStats.length > 0 && (
              <div className="bg-white rounded-3xl p-6 border border-maroon-200/80 shadow-maroon-sm">
                <h3 className="font-display text-lg font-bold text-maroon-950 mb-4">
                  Category-Wise Registrations
                </h3>
                <div className="space-y-3.5">
                  {stats.categoryStats.map((cat) => {
                    const pct =
                      stats.totalRegistrations > 0
                        ? Math.round((cat.count / stats.totalRegistrations) * 100)
                        : 0;
                    return (
                      <div key={cat.name}>
                        <div className="flex justify-between text-sm font-semibold text-maroon-900 mb-1">
                          <span>{cat.name}</span>
                          <span>
                            {cat.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 rounded-full bg-blush-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-maroon-700"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Top Cities */}
            <div className="bg-white rounded-3xl p-6 border border-maroon-200/80 shadow-maroon-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-bold text-maroon-950">
                  Top Participant Cities
                </h3>
                <MapPin className="w-4 h-4 text-maroon-600" />
              </div>
              {stats.topCities.length === 0 ? (
                <p className="text-sm text-maroon-500 py-8 text-center">
                  City statistics will appear once participants register.
                </p>
              ) : (
                <div className="space-y-3">
                  {stats.topCities.map((c) => {
                    const pct =
                      stats.totalRegistrations > 0
                        ? Math.round((c.count / stats.totalRegistrations) * 100)
                        : 0;
                    return (
                      <div key={c.city} className="flex items-center justify-between gap-4">
                        <span className="text-sm font-semibold text-maroon-900 truncate w-32">
                          {c.city}
                        </span>
                        <div className="flex-1 h-2.5 rounded-full bg-blush-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-maroon-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-maroon-700 w-10 text-right">
                          {c.count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recent Submissions (Strictly NO serial/participant numbers) */}
            <div
              className={`bg-white rounded-3xl p-6 border border-maroon-200/80 shadow-maroon-sm ${
                !stats.categoryStats?.length ? '' : 'lg:col-span-2'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-bold text-maroon-950">
                  Recent Registrations
                </h3>
                <Link
                  to="/admin/participants"
                  className="inline-flex items-center gap-1 text-xs font-bold text-maroon-700 hover:text-maroon-900"
                >
                  <span>Manage All</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              {stats.recentRegistrations.length === 0 ? (
                <p className="text-sm text-maroon-500 py-8 text-center">
                  No participants registered yet.
                </p>
              ) : (
                <div className="divide-y divide-maroon-100">
                  {stats.recentRegistrations.map((p) => (
                    <div key={p._id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-maroon-950 truncate">{p.fullName}</p>
                        <p className="text-xs text-maroon-600 truncate">
                          {p.gender}
                          {p.city ? ` • ${p.city}` : ''}
                          {p.category ? ` • ${p.category}` : ''}
                        </p>
                      </div>
                      <span className="text-[11px] font-medium text-maroon-500 whitespace-nowrap">
                        {new Date(p.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short'
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </AdminLayout>
  );
};

export default AdminDashboardPage;
