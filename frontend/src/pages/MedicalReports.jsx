import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Upload, Loader2, Search, Image as ImageIcon,
  FileX, Sparkles, Activity, Calendar, Download, Eye,
  Copy, Check, Printer, X, AlertCircle, Filter
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';
import api from '../services/api';
import VoiceInputButton from '../components/VoiceInputButton';

const reportTypes = [
  { value: 'lab', label: 'Lab Report', icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
  { value: 'xray', label: 'X-Ray', icon: ImageIcon, color: 'text-purple-600', bg: 'bg-purple-50' },
  { value: 'ultrasound', label: 'Ultrasound', icon: Activity, color: 'text-teal-600', bg: 'bg-teal-50' },
  { value: 'mri', label: 'MRI', icon: Activity, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { value: 'ct', label: 'CT Scan', icon: ImageIcon, color: 'text-orange-600', bg: 'bg-orange-50' },
  { value: 'ecg', label: 'ECG', icon: Activity, color: 'text-rose-600', bg: 'bg-rose-50' },
  { value: 'other', label: 'Other', icon: FileText, color: 'text-slate-600', bg: 'bg-slate-50' },
];

export default function MedicalReports() {
  const [reports, setReports] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [analyzingId, setAnalyzingId] = useState(null);
  const [viewReport, setViewReport] = useState(null);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef(null);
  const [showUpload, setShowUpload] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [form, setForm] = useState({
    patient: '', title: '', file_type: 'lab', notes: '', file: null,
  });

  const loadData = () => {
    setLoading(true);
    api.get('/clinical/reports/')
      .then((res) => setReports(Array.isArray(res.data) ? res.data : []))
      .catch((err) => console.error('Reports load error:', err));

    api.get('/clinical/patients/')
      .then((res) => setPatients(Array.isArray(res.data) ? res.data : []))
      .catch((err) => {
        console.error('Patients load error:', err);
        toast.error('Failed to load patients');
      })
      .finally(() => setLoading(false));
  };

  useEffect(loadData, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        toast.error('File must be under 50MB');
        return;
      }
      setForm({ ...form, file });
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!form.patient || !form.title || !form.file) {
      toast.error('Patient, title, and file are required');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('patient', form.patient);
      fd.append('title', form.title);
      fd.append('file_type', form.file_type);
      fd.append('notes', form.notes);
      fd.append('file', form.file);
      const res = await api.post('/clinical/reports/', fd);
      const newReport = res.data;
      toast.success('Report uploaded');

      const analysisRes = await api.post('/clinical/ai/analyze-report/', { report_id: newReport.id });
      newReport.ai_analysis = analysisRes.data.analysis;
      setReports((prev) => [newReport, ...prev]);
      setViewReport(newReport);
      setShowUpload(false);
      setForm({ patient: '', title: '', file_type: 'lab', notes: '', file: null });
      toast.success('AI analysis complete');
    } catch (err) {
      if (err.response?.data?.ai_analysis) {
        toast.success('Analysis complete');
        return;
      }
      const msg = err.response?.data ? Object.values(err.response.data).flat().join(', ') : 'Failed to upload report';
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const analyzeReport = async (reportId) => {
    setAnalyzingId(reportId);
    try {
      const res = await api.post('/clinical/ai/analyze-report/', { report_id: reportId });
      setReports((prev) => prev.map((r) => r.id === reportId ? { ...r, ai_analysis: res.data.analysis } : r));
      toast.success('Analysis complete');
    } catch {
      toast.error('Failed to analyze report');
    } finally {
      setAnalyzingId(null);
    }
  };

  const deleteReport = async (reportId) => {
    try {
      await api.delete(`/clinical/reports/${reportId}/`);
      setReports((prev) => prev.filter((r) => r.id !== reportId));
      toast.success('Report deleted');
    } catch {
      toast.error('Failed to delete report');
    }
  };

  const getTypeInfo = (typeVal) => reportTypes.find((t) => t.value === typeVal) || reportTypes[6];

  const filteredReports = reports.filter((r) => {
    const matchSearch = !searchTerm ||
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.patient_name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchType = typeFilter === 'all' || r.file_type === typeFilter;
    return matchSearch && matchType;
  });

  const isImageFile = (path) => {
    if (!path) return false;
    const ext = path.split('.').pop().toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 text-sky-500 animate-spin" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Medical Reports</h1>
            <p className="text-slate-500 text-sm mt-0.5">{reports.length} report{reports.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <button onClick={() => setShowUpload(!showUpload)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-medium hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/20"
        >
          <Upload className="w-4 h-4" />
          Upload Report
        </button>
      </div>

      <AnimatePresence>
        {showUpload && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <form onSubmit={handleUpload} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-900">Upload New Report</h3>
                <button type="button" onClick={() => setShowUpload(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Patient *</label>
                  <select value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all bg-white"
                  >
                    <option value="">Select patient</option>
                    {patients.length === 0 && (
                      <option value="" disabled>No patients found — add one first</option>
                    )}
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({p.age}y, {p.gender})</option>
                    ))}
                  </select>
                  {patients.length === 0 && (
                    <p className="text-xs text-amber-500 mt-1">No patients yet. <a href="/patients/new" className="underline">Add a patient</a></p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Report Title *</label>
                  <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                    placeholder="e.g., Blood Report, X-Ray Chest" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Report Type</label>
                  <select value={form.file_type} onChange={(e) => setForm({ ...form, file_type: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all bg-white"
                  >
                    {reportTypes.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">File *</label>
                  <div className="flex gap-2">
                    <input ref={fileRef} type="file" onChange={handleFileChange}
                      className="hidden" accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,.bmp,.tiff,.tif" />
                    <button type="button" onClick={() => fileRef.current?.click()}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600 transition-all text-left text-sm truncate"
                    >
                      {form.file ? form.file.name : 'Choose PDF or image...'}
                    </button>
                    {form.file && (
                      <button type="button" onClick={() => setForm({ ...form, file: null })}
                        className="px-3 py-2.5 rounded-xl border border-slate-200 text-red-400 hover:bg-red-50 transition-all">
                        <FileX className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5">
                    Accepted: PDF, JPG, PNG, GIF, WebP, BMP, TIFF (max 50MB)
                  </p>
                  {form.file && isImageFile(form.file.name) && (
                    <div className="mt-2 rounded-lg overflow-hidden border border-slate-200 h-32">
                      <img src={URL.createObjectURL(form.file)} alt="Preview"
                        className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Notes
                    <span className="font-normal text-slate-400 ml-2">(optional)</span>
                  </label>
                  <div className="flex gap-2">
                    <input type="text" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                      placeholder="Any clinical notes about this report..." />
                    <VoiceInputButton
                      onResult={(text) => setForm({ ...form, notes: form.notes + ' ' + text })}
                      language="english"
                      compact
                    />
                  </div>
                </div>
              </div>
              <button type="submit" disabled={uploading}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-medium hover:from-blue-600 hover:to-indigo-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {uploading ? 'Uploading...' : 'Upload Report'}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {reports.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search reports by title or patient..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all bg-white" />
          </div>
          <div className="relative">
            <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
              className="pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all bg-white appearance-none cursor-pointer"
            >
              <option value="all">All Types</option>
              {reportTypes.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {filteredReports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <FileText className="w-14 h-14 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-1">
            {reports.length === 0 ? 'No reports yet' : 'No matching reports'}
          </h3>
          <p className="text-slate-500 max-w-md mx-auto">
            {reports.length === 0
              ? 'Upload lab reports, X-rays, or scans for AI-powered analysis'
              : 'Try a different search term or type filter'}
          </p>
          {reports.length === 0 && (
            <button onClick={() => setShowUpload(true)}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-medium hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/20"
            >
              <Upload className="w-4 h-4" />
              Upload Your First Report
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredReports.map((report) => {
            const typeInfo = getTypeInfo(report.file_type);
            const TypeIcon = typeInfo.icon;
            const isAnalyzing = analyzingId === report.id;
            const isViewed = viewReport?.id === report.id;
            const showImage = isImageFile(report.file);

            return (
              <motion.div key={report.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all group"
              >
                {showImage && (
                  <div className="h-40 overflow-hidden bg-slate-100 relative">
                    <img src={report.file} alt={report.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                    <span className={`absolute bottom-2 left-2 px-2 py-0.5 rounded text-xs font-medium ${typeInfo.bg} ${typeInfo.color}`}>
                      {typeInfo.label}
                    </span>
                  </div>
                )}
                <div className="p-5">
                  <div className="flex items-start gap-3">
                    {!showImage && (
                      <div className={`w-10 h-10 rounded-xl ${typeInfo.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                        <TypeIcon className={`w-5 h-5 ${typeInfo.color}`} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 truncate">{report.title}</h3>
                      <p className="text-sm text-slate-500">{report.patient_name || 'Unknown patient'}</p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                        <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                        {new Date(report.uploaded_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        {!showImage && (
                          <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${typeInfo.bg} ${typeInfo.color}`}>
                            {typeInfo.label}
                          </span>
                        )}
                      </div>
                      {report.notes && (
                        <p className="text-xs text-slate-400 mt-1 truncate">{report.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 flex-wrap">
                    {!report.ai_analysis ? (
                      <button onClick={() => analyzeReport(report.id)} disabled={isAnalyzing}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xs font-medium hover:from-blue-600 hover:to-indigo-700 transition-all disabled:opacity-50 shadow-sm"
                      >
                        {isAnalyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        {isAnalyzing ? 'Analyzing...' : 'Analyze with AI'}
                      </button>
                    ) : (
                      <button onClick={() => setViewReport(isViewed ? null : report)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-medium hover:from-emerald-600 hover:to-teal-700 transition-all shadow-sm"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {isViewed ? 'Hide Analysis' : 'View Analysis'}
                      </button>
                    )}
                    <a href={report.file} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-50 transition-all"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {showImage ? 'View Image' : 'Download'}
                    </a>
                    <button onClick={() => deleteReport(report.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-red-400 text-xs font-medium hover:bg-red-50 transition-all ml-auto"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {isViewed && report.ai_analysis && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                      className="border-t border-slate-100"
                    >
                      <div className="px-5 py-4 bg-gradient-to-b from-slate-50 to-white">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-blue-500" />
                            AI Analysis
                          </h4>
                          <div className="flex items-center gap-1 print-no-print">
                            <button onClick={() => window.print()}
                              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors" title="Print">
                              <Printer className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => { navigator.clipboard.writeText(report.ai_analysis); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors" title="Copy">
                              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                        <div className="print-area prose prose-sm max-w-none text-slate-700 leading-relaxed [&_h2]:text-sm [&_h2]:font-semibold [&_h2]:text-slate-800 [&_h2]:mt-3 [&_h2]:mb-1.5 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-slate-700 [&_h3]:mt-2 [&_h3]:mb-1 [&_strong]:text-slate-800 [&_ul]:list-disc [&_ul]:pl-4 [&_ul]:space-y-0.5 [&_li]:text-xs [&_li]:text-slate-600 [&_hr]:my-2 [&_blockquote]:border-l-3 [&_blockquote]:border-blue-300 [&_blockquote]:pl-3 [&_blockquote]:py-0.5 [&_blockquote]:bg-blue-50 [&_blockquote]:rounded [&_blockquote]:text-slate-600 [&_blockquote]:italic [&_p]:text-xs [&_p]:leading-relaxed">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{report.ai_analysis}</ReactMarkdown>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}