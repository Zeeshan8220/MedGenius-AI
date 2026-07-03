import { useState, useRef } from 'react';
import { aiAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Pill, Plus, X, Loader2, AlertTriangle, Shield, Search, Copy, Check, Printer } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';
import { usePersistState } from '../hooks/usePersistState';

export default function AIDrugCheck() {
  const [drugs, setDrugs] = usePersistState('ai-drugcheck-drugs', []);
  const [input, setInput] = useState('');
  const [result, setResult] = usePersistState('ai-drugcheck-result', '');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);

  const addDrug = (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (!drugs.includes(trimmed)) {
      setDrugs([...drugs, trimmed]);
    }
    setInput('');
    inputRef.current?.focus();
  };

  const removeDrug = (name) => setDrugs(drugs.filter((d) => d !== name));

  const handleCheck = async () => {
    if (drugs.length < 2) {
      toast.error('Add at least 2 drugs to check interactions');
      return;
    }
    setLoading(true);
    setResult('');
    try {
      const res = await aiAPI.drugCheck({ drugs });
      setResult(res.data.result);
    } catch {
      toast.error('Failed to check drug interactions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
          <Pill className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Drug Interaction Checker</h1>
          <p className="text-slate-500 mt-1">Type any drug name — AI will check interactions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Search className="w-4 h-4 text-slate-400" />
              <span className="text-sm font-medium text-slate-700">Add Medications</span>
            </div>

            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && input.trim()) {
                    e.preventDefault();
                    addDrug(input);
                  }
                }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500 transition-all"
                placeholder="Type any drug name and press Enter..."
              />
              <button
                onClick={() => addDrug(input)}
                disabled={!input.trim()}
                className="px-4 py-2.5 rounded-xl bg-rose-500 text-white hover:bg-rose-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-sm font-medium"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2 min-h-[60px] p-3 rounded-xl bg-slate-50 border border-slate-200">
              {drugs.length === 0 ? (
                <span className="text-sm text-slate-400 w-full text-center py-3">
                  No drugs added yet. Type any medicine name and press Enter.
                </span>
              ) : (
                <AnimatePresence>
                  {drugs.map((drug) => (
                    <motion.span key={drug} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-100 text-rose-700 text-sm font-medium"
                    >
                      <Pill className="w-3.5 h-3.5" /> {drug}
                      <button onClick={() => removeDrug(drug)} className="hover:text-rose-900 transition-colors ml-1">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </motion.span>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {drugs.length > 0 && (
              <div className="text-xs text-slate-400 bg-slate-50 rounded-lg px-3 py-2">
                Added {drugs.length} drug{drugs.length !== 1 ? 's' : ''}. 
                {drugs.length < 2 ? ' Add at least 1 more to check interactions.' : ' Click "Check Interactions" below.'}
              </div>
            )}

            <button onClick={handleCheck} disabled={loading || drugs.length < 2}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-medium hover:from-rose-600 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-rose-500/20"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Shield className="w-5 h-5" />}
              {loading ? 'Checking...' : 'Check Interactions'}
            </button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="bg-white rounded-2xl p-6 border border-slate-200 h-full">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                <span className="text-sm font-medium text-slate-700">Interaction Report</span>
              </div>
              {result && (
                <div className="flex items-center gap-1 print-no-print">
                  <button onClick={() => window.print()} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors" title="Print">
                    <Printer className="w-4 h-4" />
                  </button>
                  <button onClick={() => { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors" title="Copy">
                    {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button onClick={() => { setResult(''); setDrugs([]); }} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-red-500 transition-colors text-xs" title="Clear">
                    ✕
                  </button>
                </div>
              )}
            </div>
            <div className="mt-4 print-area">
              {result ? (
                <div className="prose prose-sm max-w-none text-slate-700 leading-relaxed [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-slate-800 [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-slate-700 [&_h3]:mt-3 [&_h3]:mb-1.5 [&_strong]:text-slate-800 [&_table]:w-full [&_table]:border-collapse [&_th]:bg-slate-50 [&_th]:text-left [&_th]:px-3 [&_th]:py-2 [&_th]:text-xs [&_th]:font-semibold [&_th]:text-slate-600 [&_th]:border [&_th]:border-slate-200 [&_td]:px-3 [&_td]:py-2 [&_td]:text-sm [&_td]:border [&_td]:border-slate-200 [&_tr]:even:bg-slate-50 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_li]:text-sm [&_li]:text-slate-600 [&_hr]:my-4 [&_hr]:border-slate-200 [&_blockquote]:border-l-4 [&_blockquote]:border-sky-300 [&_blockquote]:pl-4 [&_blockquote]:py-1 [&_blockquote]:bg-sky-50 [&_blockquote]:rounded-r-lg [&_blockquote]:text-slate-600 [&_blockquote]:italic [&_p]:text-sm [&_p]:leading-relaxed">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{result}</ReactMarkdown>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Shield className="w-12 h-12 text-slate-200 mb-4" />
                  <p className="text-slate-400 text-sm">Add at least 2 drugs and click check</p>
                  <p className="text-slate-300 text-xs mt-1">AI will analyze all possible interactions</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
