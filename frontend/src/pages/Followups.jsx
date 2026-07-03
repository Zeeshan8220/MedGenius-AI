import { useState, useEffect } from 'react';
import { visitsAPI } from '../services/api';
import { motion } from 'framer-motion';
import { CalendarCheck, Calendar, Clock, User, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Followups() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');

  useEffect(() => {
    visitsAPI.list()
      .then((res) => setVisits(res.data))
      .catch(() => toast.error('Failed to load follow-ups'))
      .finally(() => setLoading(false));
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const followups = visits.filter((v) => v.follow_up_date);
  const pending = followups.filter((v) => new Date(v.follow_up_date) >= today);
  const completed = followups.filter((v) => new Date(v.follow_up_date) < today);
  const overdue = followups.filter((v) => {
    const d = new Date(v.follow_up_date);
    return d < today && d > new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  });

  const displayed = filter === 'pending' ? pending : filter === 'overdue' ? overdue : completed;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 text-sky-500 animate-spin" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
          <CalendarCheck className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Follow-ups</h1>
          <p className="text-slate-500 mt-1">{pending.length} pending follow-up{pending.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { key: 'pending', label: 'Pending', count: pending.length, color: 'bg-amber-500', textColor: 'text-amber-600', bgColor: 'bg-amber-50' },
          { key: 'overdue', label: 'Overdue (7d)', count: overdue.length, color: 'bg-red-500', textColor: 'text-red-600', bgColor: 'bg-red-50' },
          { key: 'completed', label: 'Completed', count: completed.length, color: 'bg-emerald-500', textColor: 'text-emerald-600', bgColor: 'bg-emerald-50' },
        ].map((tab) => (
          <button key={tab.key} onClick={() => setFilter(tab.key)}
            className={`p-4 rounded-xl border-2 transition-all text-left ${
              filter === tab.key
                ? `${tab.bgColor} border-${tab.color.replace('bg-', '')}`
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <p className={`text-2xl font-bold ${tab.textColor}`}>{tab.count}</p>
            <p className="text-sm text-slate-600 mt-1">{tab.label}</p>
          </button>
        ))}
      </div>

      {displayed.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <CalendarCheck className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-1">No {filter} follow-ups</h3>
          <p className="text-slate-500">All good! No {filter} follow-up appointments.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map((visit) => {
            const followDate = new Date(visit.follow_up_date);
            const isOverdue = followDate < today;
            const isToday = followDate.toDateString() === today.toDateString();

            return (
              <motion.div key={visit.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-5 border border-slate-200 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white ${
                    isOverdue ? 'bg-gradient-to-br from-red-400 to-red-600' :
                    isToday ? 'bg-gradient-to-br from-amber-400 to-orange-600' :
                    'bg-gradient-to-br from-emerald-400 to-teal-600'
                  }`}>
                    {isOverdue ? <XCircle className="w-5 h-5" /> :
                     isToday ? <Clock className="w-5 h-5" /> :
                     <CheckCircle className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900">{visit.patient_name}</h3>
                    <p className="text-sm text-slate-500 mt-0.5">{visit.diagnosis || 'No diagnosis'}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Follow-up: {followDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        Symptoms: {visit.symptoms?.slice(0, 50)}...
                      </span>
                    </div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    isOverdue ? 'bg-red-100 text-red-700' :
                    isToday ? 'bg-amber-100 text-amber-700' :
                    'bg-emerald-100 text-emerald-700'
                  }`}>
                    {isOverdue ? 'Overdue' : isToday ? 'Today' : 'Upcoming'}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
