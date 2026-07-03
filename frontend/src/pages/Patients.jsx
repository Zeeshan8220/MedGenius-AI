import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { patientsAPI } from '../services/api';
import { motion } from 'framer-motion';
import {
  Plus, Search, User, Phone, Calendar,
  MoreVertical, Edit, Trash2, ChevronRight,
  UserRound, CircleUserRound, Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 },
};

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    patientsAPI.list()
      .then((res) => setPatients(res.data))
      .catch(() => toast.error('Failed to load patients'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    try {
      await patientsAPI.delete(id);
      setPatients((prev) => prev.filter((p) => p.id !== id));
      toast.success('Patient deleted');
    } catch {
      toast.error('Failed to delete patient');
    }
    setDeleteId(null);
  };

  const filtered = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.phone?.includes(search)
  );

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Patients</h1>
          <p className="text-slate-500 mt-1">{patients.length} total patients</p>
        </div>
        <Link
          to="/patients/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white font-medium hover:from-sky-600 hover:to-blue-700 transition-all shadow-lg shadow-sky-500/20"
        >
          <Plus className="w-4 h-4" />
          Add Patient
        </Link>
      </motion.div>

      <motion.div variants={item}>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search patients by name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 shadow-sm"
          />
        </div>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-sky-500 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <motion.div variants={item} className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <User className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-1">No patients found</h3>
          <p className="text-slate-500 mb-4">{search ? 'Try a different search' : 'Start by adding your first patient'}</p>
          {!search && (
            <Link
              to="/patients/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 text-white font-medium hover:bg-sky-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Patient
            </Link>
          )}
        </motion.div>
      ) : (
        <motion.div variants={item} className="grid gap-4">
          {filtered.map((patient) => (
            <div
              key={patient.id}
              className="group bg-white rounded-2xl p-5 border border-slate-200 hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-200 cursor-pointer"
              onClick={() => navigate(`/patients/${patient.id}`)}
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg ${
                  patient.gender === 'Male'
                    ? 'bg-gradient-to-br from-sky-400 to-blue-600'
                    : patient.gender === 'Female'
                    ? 'bg-gradient-to-br from-pink-400 to-rose-600'
                    : 'bg-gradient-to-br from-slate-400 to-slate-600'
                }`}>
                  <UserRound className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900">{patient.name}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {patient.age} yrs
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                    {patient.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" /> {patient.phone}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {new Date(patient.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => { e.stopPropagation(); navigate(`/patients/${patient.id}/edit`); }}
                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-sky-600 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <div className="relative">
                    <button
                      onClick={(e) => { e.stopPropagation(); setDeleteId(deleteId === patient.id ? null : patient.id); }}
                      className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    {deleteId === patient.id && (
                      <div className="absolute right-0 top-full mt-1 z-10 bg-white rounded-xl border border-slate-200 shadow-xl p-3 min-w-[180px] animate-scale-in" onClick={(e) => e.stopPropagation()}>
                        <p className="text-xs text-slate-600 mb-2">Delete this patient?</p>
                        <div className="flex gap-2">
                          <button onClick={() => handleDelete(patient.id)} className="flex-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors">
                            Delete
                          </button>
                          <button onClick={() => setDeleteId(null)} className="flex-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors">
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-500 transition-colors" />
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
