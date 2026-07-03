import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import AddPatient from './pages/AddPatient';
import PatientDetail from './pages/PatientDetail';
import Visits from './pages/Visits';
import AISummary from './pages/AISummary';
import AIDrugCheck from './pages/AIDrugCheck';
import AIDiagnosis from './pages/AIDiagnosis';
import AIPrescription from './pages/AIPrescription';
import Followups from './pages/Followups';
import MedicalReports from './pages/MedicalReports';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/patients" element={<Patients />} />
            <Route path="/patients/new" element={<AddPatient />} />
            <Route path="/patients/:id" element={<PatientDetail />} />
            <Route path="/visits" element={<Visits />} />
            <Route path="/visits/new" element={<Visits />} />
            <Route path="/ai-summary" element={<AISummary />} />
            <Route path="/ai-drug-check" element={<AIDrugCheck />} />
            <Route path="/ai-diagnosis" element={<AIDiagnosis />} />
            <Route path="/ai-prescription" element={<AIPrescription />} />
            <Route path="/followups" element={<Followups />} />
            <Route path="/reports" element={<MedicalReports />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
