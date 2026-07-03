import { useState } from 'react';
import { aiAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { ClipboardPlus, Plus, X, Loader2, Sparkles, Trash2, Copy, Check, Printer } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';
import { usePersistState } from '../hooks/usePersistState';

export default function AIPrescription() {
  const [form, setForm] = usePersistState('ai-prescription-form', { patient_name: '', age: '', gender: 'Male', diagnosis: '', notes: '' });
  const [medicines, setMedicines] = usePersistState('ai-prescription-medicines', []);
  const [currentMed, setCurrentMed] = useState({ name: '', dose: '', frequency: '', duration: '' });
  const [prescription, setPrescription] = usePersistState('ai-prescription-result', '');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const addMedicine = () => {
    if (!currentMed.name || !currentMed.dose) {
      toast.error('Medicine name and dose are required');
      return;
    }
    setMedicines([...medicines, { ...currentMed }]);
    setCurrentMed({ name: '', dose: '', frequency: '', duration: '' });
  };

  const removeMedicine = (index) => setMedicines(medicines.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.patient_name || !form.age || !form.diagnosis || medicines.length === 0) {
      toast.error('Patient name, age, diagnosis, and at least 1 medicine are required');
      return;
    }
    setLoading(true);
    setPrescription('');
    try {
      const res = await aiAPI.prescription({
        ...form,
        age: parseInt(form.age),
        medicines,
      });
      setPrescription(res.data.prescription);
    } catch {
      toast.error('Failed to generate prescription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <ClipboardPlus className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Prescription Writer</h1>
          <p className="text-slate-500 mt-1">Generate clean, professional prescriptions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
              <h3 className="text-sm font-medium text-slate-700 border-b border-slate-100 pb-3">Patient Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Patient Name</label>
                  <input type="text" value={form.patient_name} onChange={(e) => setForm({ ...form, patient_name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
                    placeholder="Full name" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Age</label>
                  <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} min="0" max="150"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
                    placeholder="Years" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
                  <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all bg-white">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Diagnosis</label>
                <input type="text" value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
                  placeholder="e.g., Acute Bronchitis, Hypertension" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
              <h3 className="text-sm font-medium text-slate-700 border-b border-slate-100 pb-3">Medicines</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Medicine Name</label>
                  <input type="text" value={currentMed.name}
                    onChange={(e) => setCurrentMed({ ...currentMed, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all text-sm"
                    placeholder="e.g., Amoxicillin, Brufen" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Dose</label>
                  <input type="text" value={currentMed.dose}
                    onChange={(e) => setCurrentMed({ ...currentMed, dose: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all text-sm"
                    placeholder="e.g., 500mg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Frequency</label>
                  <input type="text" value={currentMed.frequency}
                    onChange={(e) => setCurrentMed({ ...currentMed, frequency: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all text-sm"
                    placeholder="e.g., 3 times/day" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Duration</label>
                  <input type="text" value={currentMed.duration}
                    onChange={(e) => setCurrentMed({ ...currentMed, duration: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all text-sm"
                    placeholder="e.g., 7 days" />
                </div>
              </div>
              <button type="button" onClick={addMedicine}
                className="w-full py-2 rounded-lg border-2 border-dashed border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600 transition-all text-sm font-medium flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Medicine
              </button>

              <AnimatePresence>
                {medicines.map((med, index) => (
                  <motion.div key={index} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 100 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900">{med.name}</p>
                      <p className="text-xs text-slate-500">{med.dose} | {med.frequency} | {med.duration}</p>
                    </div>
                    <button onClick={() => removeMedicine(index)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200">
              <label className="block text-sm font-medium text-slate-700 mb-1">Additional Notes</label>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all resize-none"
                placeholder="Any special instructions..." />
              <button type="submit" disabled={loading}
                className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium hover:from-indigo-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                {loading ? 'Generating...' : 'Generate Prescription'}
              </button>
            </div>
          </form>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="bg-white rounded-2xl p-6 border border-slate-200 h-full lg:sticky lg:top-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ClipboardPlus className="w-4 h-4 text-indigo-500" />
                <span className="text-sm font-medium text-slate-700">Generated Prescription</span>
              </div>
              {prescription && (
                <div className="flex items-center gap-1 print-no-print">
                  <button onClick={() => window.print()} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors" title="Print">
                    <Printer className="w-4 h-4" />
                  </button>
                  <button onClick={() => { navigator.clipboard.writeText(prescription); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors" title="Copy">
                    {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button onClick={() => { setPrescription(''); setMedicines([]); }} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-red-500 transition-colors text-xs" title="Clear">
                    ✕
                  </button>
                </div>
              )}
            </div>
            <div className="mt-4 print-area">
              {prescription ? (
                <div className="prose prose-sm max-w-none text-slate-700 leading-relaxed [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-slate-800 [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-slate-700 [&_h3]:mt-3 [&_h3]:mb-1.5 [&_strong]:text-slate-800 [&_table]:w-full [&_table]:border-collapse [&_th]:bg-slate-50 [&_th]:text-left [&_th]:px-3 [&_th]:py-2 [&_th]:text-xs [&_th]:font-semibold [&_th]:text-slate-600 [&_th]:border [&_th]:border-slate-200 [&_td]:px-3 [&_td]:py-2 [&_td]:text-sm [&_td]:border [&_td]:border-slate-200 [&_tr]:even:bg-slate-50 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_li]:text-sm [&_li]:text-slate-600 [&_hr]:my-4 [&_hr]:border-slate-200 [&_blockquote]:border-l-4 [&_blockquote]:border-sky-300 [&_blockquote]:pl-4 [&_blockquote]:py-1 [&_blockquote]:bg-sky-50 [&_blockquote]:rounded-r-lg [&_blockquote]:text-slate-600 [&_blockquote]:italic [&_p]:text-sm [&_p]:leading-relaxed">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{prescription}</ReactMarkdown>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <ClipboardPlus className="w-12 h-12 text-slate-200 mb-4" />
                  <p className="text-slate-400 text-sm">Fill in details and add medicines</p>
                  <p className="text-slate-300 text-xs mt-1">AI will generate a clean, printable prescription</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
