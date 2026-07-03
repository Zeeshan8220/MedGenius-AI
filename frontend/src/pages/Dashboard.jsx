import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { motion } from 'framer-motion';
import {
  Users, Activity, CalendarCheck, AlertTriangle,
  TrendingUp, UserPlus, Clock, Stethoscope,
  ChevronRight, Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';

const statCards = [
  { key: 'total_patients', icon: Users, label: 'Total Patients', color: 'from-sky-500 to-blue-600', bg: 'bg-sky-50', textColor: 'text-sky-600' },
  { key: 'total_visits', icon: Activity, label: 'Total Visits', color: 'from-violet-500 to-purple-600', bg: 'bg-violet-50', textColor: 'text-violet-600' },
  { key: 'today_visits', icon: CalendarCheck, label: "Today's Visits", color: 'from-emerald-500 to-teal-600', bg: 'bg-emerald-50', textColor: 'text-emerald-600' },
  { key: 'pending_followups', icon: AlertTriangle, label: 'Pending Follow-ups', color: 'from-amber-500 to-orange-600', bg: 'bg-amber-50', textColor: 'text-amber-600' },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.stats()
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-10 h-10 border-4 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
      </div>
    );
  }

  const quickActions = [
    { to: '/patients/new', icon: UserPlus, label: 'Add Patient', desc: 'Register a new patient', color: 'text-sky-500', bg: 'bg-sky-50' },
    { to: '/visits/new', icon: Stethoscope, label: 'New Visit', desc: 'Record a patient visit', color: 'text-violet-500', bg: 'bg-violet-50' },
    { to: '/ai-summary', icon: Clock, label: 'AI Summary', desc: 'Generate clinical summary', color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { to: '/ai-prescription', icon: Calendar, label: 'Prescription', desc: 'Write a prescription', color: 'text-amber-500', bg: 'bg-amber-50' },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Welcome back, Doctor. Here's your practice overview.</p>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          const value = stats?.[card.key] ?? 0;
          return (
            <div key={card.key} className="bg-white rounded-2xl p-5 border border-slate-200 hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-300 group">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-11 h-11 rounded-xl ${card.bg} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${card.textColor}`} />
                </div>
                <div className={`h-1.5 w-16 rounded-full bg-gradient-to-r ${card.color} opacity-20`} />
              </div>
              <p className="text-3xl font-bold text-slate-900">{value}</p>
              <p className="text-sm text-slate-500 mt-1">{card.label}</p>
            </div>
          );
        })}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={item} className="bg-white rounded-2xl p-6 border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.to}
                  to={action.to}
                  className="group p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all duration-200"
                >
                  <div className={`w-10 h-10 rounded-lg ${action.bg} flex items-center justify-center mb-3`}>
                    <Icon className={`w-5 h-5 ${action.color}`} />
                  </div>
                  <p className="font-medium text-slate-900 text-sm group-hover:text-sky-600 transition-colors">{action.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{action.desc}</p>
                </Link>
              );
            })}
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-white rounded-2xl p-6 border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Recent Visits</h2>
            <Link to="/visits" className="text-sm text-sky-600 hover:text-sky-700 flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {stats?.recent_visits?.length > 0 ? (
              stats.recent_visits.slice(0, 4).map((visit) => (
                <div key={visit.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
                    {visit.patient_name?.[0]?.toUpperCase() || 'P'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{visit.patient_name}</p>
                    <p className="text-xs text-slate-500 truncate">{visit.diagnosis?.slice(0, 60) || 'No diagnosis'}</p>
                  </div>
                  <span className="text-xs text-slate-400">{new Date(visit.date).toLocaleDateString()}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 text-center py-6">No visits yet. Start by adding a patient.</p>
            )}
          </div>
        </motion.div>
      </div>

      <motion.div variants={item} className="bg-white rounded-2xl p-6 border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900">Recent Patients</h2>
          <Link to="/patients" className="text-sm text-sky-600 hover:text-sky-700 flex items-center gap-1">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-200">
                <th className="pb-3 font-medium">Name</th>
                <th className="pb-3 font-medium">Age</th>
                <th className="pb-3 font-medium">Gender</th>
                <th className="pb-3 font-medium">Phone</th>
                <th className="pb-3 font-medium">Added</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recent_patients?.length > 0 ? (
                stats.recent_patients.map((patient) => (
                  <tr key={patient.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-3 font-medium text-slate-900">{patient.name}</td>
                    <td className="py-3 text-slate-600">{patient.age}</td>
                    <td className="py-3 text-slate-600">{patient.gender}</td>
                    <td className="py-3 text-slate-600">{patient.phone || '—'}</td>
                    <td className="py-3 text-slate-500">{new Date(patient.created_at).toLocaleDateString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">No patients yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}
