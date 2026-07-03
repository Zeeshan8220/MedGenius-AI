import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { patientsAPI, visitsAPI, aiAPI } from '../services/api';
import { motion } from 'framer-motion';
import {
  ArrowLeft, User, Phone, Calendar, MapPin,
  UserRound, CircleUserRound, Stethoscope, FileText, Plus,
  Clock, Loader2, Activity
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';

export default function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summary, setSummary] = useState('');

  useEffect(() => {
    patientsAPI.get(id)
      .then((res) => setPatient(res.data))
      .catch(() => { toast.error('Patient not found'); navigate('/patients'); })
      .finally(() => setLoading(false));
  }, [id]);

  const generateSummary = async () => {
    const latestVisit = patient?.visits?.[patient.visits.length - 1];
    if (!latestVisit) {
      toast.error('No visits found. Add a visit first.');
      return;
    }
    setSummaryLoading(true);
    setSummary('');
    try {
      const res = await aiAPI.summary({
        name: patient.name,
        age: patient.age,
        gender: patient.gender,
        symptoms: latestVisit.symptoms || '',
        notes: latestVisit.notes || '',
      });
      setSummary(res.data.summary);
    } catch {
      toast.error('Failed to generate summary');
    } finally {
      setSummaryLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 text-sky-500 animate-spin" />
      </div>
    );
  }

  if (!patient) return null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/patients')} className="p-2 rounded-xl hover:bg-white transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{patient.name}</h1>
          <p className="text-slate-500 mt-1">Patient Profile</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 border border-slate-200">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 ${
              patient.gender === 'Male'
                ? 'bg-gradient-to-br from-sky-400 to-blue-600'
                : patient.gender === 'Female'
                ? 'bg-gradient-to-br from-pink-400 to-rose-600'
                : 'bg-gradient-to-br from-slate-400 to-slate-600'
            }`}>
              <UserRound className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 text-center">{patient.name}</h2>
            <p className="text-slate-500 text-center text-sm">{patient.gender}, {patient.age} years</p>

            <div className="mt-6 space-y-3">
              {patient.phone && (
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Phone className="w-4 h-4 text-slate-400" /> {patient.phone}
                </div>
              )}
              {patient.address && (
                <div className="flex items-start gap-3 text-sm text-slate-600">
                  <MapPin className="w-4 h-4 text-slate-400 mt-0.5" /> {patient.address}
                </div>
              )}
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Calendar className="w-4 h-4 text-slate-400" /> Patient since {new Date(patient.created_at).toLocaleDateString()}
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <Link to={`/visits/new?patient=${patient.id}`}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-sky-500 text-white font-medium hover:bg-sky-600 transition-colors text-sm"
              >
                <Plus className="w-4 h-4" /> New Visit
              </Link>
              <button onClick={generateSummary} disabled={summaryLoading}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition-colors text-sm disabled:opacity-50"
              >
                {summaryLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
                {summaryLoading ? 'Generating...' : 'Generate AI Summary'}
              </button>
            </div>
          </div>
        </motion.div>

        <div className="lg:col-span-2 space-y-6">
          {summary && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-6 border border-slate-200"
            >
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-sky-500" />
                <h3 className="font-semibold text-slate-900">AI Generated Summary</h3>
              </div>
              <div className="prose prose-sm max-w-none text-slate-700 leading-relaxed [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-slate-800 [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-slate-700 [&_h3]:mt-3 [&_h3]:mb-1.5 [&_strong]:text-slate-800 [&_table]:w-full [&_table]:border-collapse [&_th]:bg-slate-50 [&_th]:text-left [&_th]:px-3 [&_th]:py-2 [&_th]:text-xs [&_th]:font-semibold [&_th]:text-slate-600 [&_th]:border [&_th]:border-slate-200 [&_td]:px-3 [&_td]:py-2 [&_td]:text-sm [&_td]:border [&_td]:border-slate-200 [&_tr]:even:bg-slate-50 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_li]:text-sm [&_li]:text-slate-600 [&_hr]:my-4 [&_hr]:border-slate-200 [&_blockquote]:border-l-4 [&_blockquote]:border-sky-300 [&_blockquote]:pl-4 [&_blockquote]:py-1 [&_blockquote]:bg-sky-50 [&_blockquote]:rounded-r-lg [&_blockquote]:text-slate-600 [&_blockquote]:italic [&_p]:text-sm [&_p]:leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{summary}</ReactMarkdown>
              </div>
            </motion.div>
          )}

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 border border-slate-200"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-violet-500" />
                <h3 className="font-semibold text-slate-900">Visit History</h3>
              </div>
              <span className="text-sm text-slate-500">{patient.visits?.length || 0} visits</span>
            </div>

            {patient.visits?.length > 0 ? (
              <div className="space-y-3">
                {[...patient.visits].reverse().map((visit) => (
                  <div key={visit.id} className="p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs flex items-center gap-1 text-slate-500">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(visit.date).toLocaleString()}
                      </span>
                      {visit.follow_up_date && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                          Follow-up: {new Date(visit.follow_up_date).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    {visit.symptoms && (
                      <div className="mb-2">
                        <span className="text-xs font-medium text-slate-500">Symptoms:</span>
                        <p className="text-sm text-slate-700 mt-0.5">{visit.symptoms}</p>
                      </div>
                    )}
                    {visit.diagnosis && (
                      <div>
                        <span className="text-xs font-medium text-slate-500">Diagnosis:</span>
                        <p className="text-sm text-slate-700 mt-0.5">{visit.diagnosis}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Stethoscope className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No visit history</p>
                <Link to={`/visits/new?patient=${patient.id}`}
                  className="inline-flex items-center gap-1 text-sm text-sky-600 hover:text-sky-700 mt-2 font-medium"
                >
                  <Plus className="w-3.5 h-3.5" /> Add first visit
                </Link>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
