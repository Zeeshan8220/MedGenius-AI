import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { visitsAPI, patientsAPI } from '../services/api';
import { motion } from 'framer-motion';
import { Stethoscope, Plus, ArrowLeft, Loader2, Calendar, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import VoiceInputButton from '../components/VoiceInputButton';

export default function Visits() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const patientIdParam = searchParams.get('patient');
  const isNew = location.pathname.includes('/new');

  const [patients, setPatients] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    patient: patientIdParam || '',
    symptoms: '',
    diagnosis: '',
    notes: '',
    follow_up_date: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      patientsAPI.list(),
      visitsAPI.list(),
    ])
      .then(([patRes, visRes]) => {
        setPatients(patRes.data);
        setVisits(visRes.data);
      })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.patient || !form.symptoms) {
      toast.error('Patient and symptoms are required');
      return;
    }
    setSubmitting(true);
    try {
      await visitsAPI.create({
        ...form,
        patient: parseInt(form.patient),
        follow_up_date: form.follow_up_date || null,
      });
      toast.success('Visit recorded successfully');
      navigate('/visits');
    } catch {
      toast.error('Failed to record visit');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 text-sky-500 animate-spin" />
      </div>
    );
  }

  if (isNew) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/visits')} className="p-2 rounded-xl hover:bg-white transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">New Visit</h1>
            <p className="text-slate-500 mt-1">Record a patient visit</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 border border-slate-200 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Patient *</label>
            <select name="patient" value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all bg-white"
            >
              <option value="">Select a patient</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.age}, {p.gender})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Symptoms *</label>
            <div className="relative">
              <textarea name="symptoms" value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all resize-none pr-12"
                placeholder="Describe the patient's symptoms..."
              />
              <div className="absolute right-2 bottom-2">
                <VoiceInputButton compact onResult={(text) => setForm({ ...form, symptoms: form.symptoms + (form.symptoms ? ' ' : '') + text })} />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Diagnosis</label>
            <textarea name="diagnosis" value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
              rows={2}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all resize-none"
              placeholder="Diagnosis (or use AI Diagnosis tool)"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
            <div className="relative">
              <textarea name="notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={2}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all resize-none pr-12"
                placeholder="Additional notes..."
              />
              <div className="absolute right-2 bottom-2">
                <VoiceInputButton compact onResult={(text) => setForm({ ...form, notes: form.notes + (form.notes ? ' ' : '') + text })} />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Follow-up Date</label>
            <input type="date" name="follow_up_date" value={form.follow_up_date}
              onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
            <button type="submit" disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-medium hover:from-violet-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-violet-500/20"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              {submitting ? 'Saving...' : 'Save Visit'}
            </button>
            <button type="button" onClick={() => navigate('/visits')}
              className="px-6 py-3 rounded-xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Visits</h1>
          <p className="text-slate-500 mt-1">{visits.length} total visits</p>
        </div>
        <button onClick={() => navigate('/visits/new')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-medium hover:from-violet-600 hover:to-purple-700 transition-all shadow-lg shadow-violet-500/20"
        >
          <Plus className="w-4 h-4" /> New Visit
        </button>
      </div>

      {visits.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Stethoscope className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-1">No visits recorded</h3>
          <p className="text-slate-500">Start by recording a patient visit</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-slate-600">
                  <th className="p-4 font-medium">Patient</th>
                  <th className="p-4 font-medium">Date</th>
                  <th className="p-4 font-medium">Symptoms</th>
                  <th className="p-4 font-medium">Diagnosis</th>
                  <th className="p-4 font-medium">Follow-up</th>
                </tr>
              </thead>
              <tbody>
                {visits.map((visit) => (
                  <tr key={visit.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-medium text-slate-900">{visit.patient_name}</td>
                    <td className="p-4 text-slate-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {new Date(visit.date).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600 max-w-[200px] truncate">{visit.symptoms}</td>
                    <td className="p-4 text-slate-600 max-w-[200px] truncate">{visit.diagnosis || '—'}</td>
                    <td className="p-4">
                      {visit.follow_up_date ? (
                        <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700 w-fit">
                          <Clock className="w-3 h-3" />
                          {new Date(visit.follow_up_date).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
}
