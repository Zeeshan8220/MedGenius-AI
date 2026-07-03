import { useState } from 'react';
import { aiAPI } from '../services/api';
import { motion } from 'framer-motion';
import { FileText, Loader2, Sparkles, User, Activity, Heart, ClipboardList, Copy, Check, Printer } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';
import { usePersistState } from '../hooks/usePersistState';
import VoiceInputButton from '../components/VoiceInputButton';

export default function AISummary() {
  const [form, setForm] = usePersistState('ai-summary-form', {
    name: '', age: '', gender: 'Male', symptoms: '',
    vitals: '', history: '', notes: '',
  });
  const [summary, setSummary] = usePersistState('ai-summary-result', '');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.age || !form.symptoms) {
      toast.error('Patient name, age, and symptoms are required');
      return;
    }
    setLoading(true);
    setSummary('');
    try {
      const res = await aiAPI.summary({ ...form, age: parseInt(form.age) });
      setSummary(res.data.summary);
    } catch {
      toast.error('Failed to generate summary');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
          <FileText className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Patient Summary</h1>
          <p className="text-slate-500 mt-1">Generate structured clinical summaries instantly</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <User className="w-4 h-4 text-slate-400" />
              <span className="text-sm font-medium text-slate-700">Patient Information</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Patient Name</label>
                <input type="text" name="name" value={form.name} onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
                  placeholder="Full name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Age</label>
                <input type="number" name="age" value={form.age} onChange={handleChange} min="0" max="150"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
                  placeholder="Years" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
                <select name="gender" value={form.gender} onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all bg-white">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-slate-400" /> Symptoms
              </label>
              <div className="relative">
                <textarea name="symptoms" value={form.symptoms} onChange={handleChange} rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all resize-none pr-10"
                  placeholder='Describe symptoms... (or click 🎤 to speak)' />
                <div className="absolute right-2 bottom-2">
                  <VoiceInputButton compact onResult={(text) => setForm({ ...form, symptoms: form.symptoms + (form.symptoms ? ' ' : '') + text })} />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 text-slate-400" /> Vitals
              </label>
              <input type="text" name="vitals" value={form.vitals} onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
                placeholder="BP: 120/80, HR: 72, Temp: 98.6F" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
                <ClipboardList className="w-3.5 h-3.5 text-slate-400" /> History
              </label>
              <div className="relative">
                <textarea name="history" value={form.history} onChange={handleChange} rows={2}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all resize-none pr-10"
                  placeholder="Relevant medical history..." />
                <div className="absolute right-2 bottom-2">
                  <VoiceInputButton compact onResult={(text) => setForm({ ...form, history: form.history + (form.history ? ' ' : '') + text })} />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Additional Notes</label>
              <div className="relative">
                <textarea name="notes" value={form.notes} onChange={handleChange} rows={2}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all resize-none pr-10"
                  placeholder="Any other notes..." />
                <div className="absolute right-2 bottom-2">
                  <VoiceInputButton compact onResult={(text) => setForm({ ...form, notes: form.notes + (form.notes ? ' ' : '') + text })} />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-medium hover:from-amber-600 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
              {loading ? 'Generating...' : 'Generate Summary'}
            </button>
          </form>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="bg-white rounded-2xl p-6 border border-slate-200 h-full">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-medium text-slate-700">Generated Summary</span>
              </div>
              {summary && (
                <div className="flex items-center gap-1">
                  <button onClick={() => window.print()} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors print-no-print" title="Print">
                    <Printer className="w-4 h-4" />
                  </button>
                  <button onClick={() => { navigator.clipboard.writeText(summary); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors print-no-print" title="Copy">
                    {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button onClick={() => setSummary('')} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-red-500 transition-colors text-xs print-no-print" title="Clear">
                    ✕
                  </button>
                </div>
              )}
            </div>
            <div className="mt-4 print-area">
              {summary ? (
                <div className="prose prose-sm max-w-none text-slate-700 leading-relaxed [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-slate-800 [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-slate-700 [&_h3]:mt-3 [&_h3]:mb-1.5 [&_strong]:text-slate-800 [&_table]:w-full [&_table]:border-collapse [&_th]:bg-slate-50 [&_th]:text-left [&_th]:px-3 [&_th]:py-2 [&_th]:text-xs [&_th]:font-semibold [&_th]:text-slate-600 [&_th]:border [&_th]:border-slate-200 [&_td]:px-3 [&_td]:py-2 [&_td]:text-sm [&_td]:border [&_td]:border-slate-200 [&_tr]:even:bg-slate-50 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_li]:text-sm [&_li]:text-slate-600 [&_hr]:my-4 [&_hr]:border-slate-200 [&_blockquote]:border-l-4 [&_blockquote]:border-sky-300 [&_blockquote]:pl-4 [&_blockquote]:py-1 [&_blockquote]:bg-sky-50 [&_blockquote]:rounded-r-lg [&_blockquote]:text-slate-600 [&_blockquote]:italic [&_p]:text-sm [&_p]:leading-relaxed">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{summary}</ReactMarkdown>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <FileText className="w-12 h-12 text-slate-200 mb-4" />
                  <p className="text-slate-400 text-sm">Fill in the patient details and click generate</p>
                  <p className="text-slate-300 text-xs mt-1">The AI will create a structured clinical summary</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
