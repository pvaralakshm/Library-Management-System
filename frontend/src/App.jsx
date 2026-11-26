import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Login from './pages/Login.jsx';
import Management from './pages/Management.jsx';
import Circulation from './pages/Circulation.jsx';
import Reports from './pages/Reports.jsx';

function Protected({ children }) {
  return localStorage.getItem('library_token') ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return <Routes><Route path="/login" element={localStorage.getItem('library_token') ? <Navigate to="/" replace /> : <Login />} /><Route element={<Protected><AppLayout /></Protected>}><Route path="/" element={<Dashboard />} /><Route path="/books" element={<Management type="books" />} /><Route path="/students" element={<Management type="students" />} /><Route path="/circulation" element={<Circulation />} /><Route path="/reports" element={<Reports />} /></Route><Route path="*" element={<Navigate to="/" replace />} /></Routes>;
}
