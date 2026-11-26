import { useEffect, useState } from 'react';
import { AlertCircle, BookOpen, CheckCircle2, Clock3, Download, RefreshCw, RotateCcw } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';

const metrics = [
  { key: 'totalBooks', label: 'Total books', icon: BookOpen, tone: 'blue' },
  { key: 'issuedBooks', label: 'Issued books', icon: RotateCcw, tone: 'amber' },
  { key: 'availableBooks', label: 'Available books', icon: CheckCircle2, tone: 'green' },
  { key: 'overdueBooks', label: 'Overdue books', icon: Clock3, tone: 'red' },
];

export default function Reports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  async function load() {
    setLoading(true); setError('');
    try { const result = await api.get('/reports'); setReport(result.data); }
    catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  function downloadCsv() {
    if (!report) return;
    const csv = ['Report,Count', ...metrics.map((metric) => `${metric.label},${report[metric.key] ?? 0}`)].join('\n');
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'library-report.csv'; link.click(); URL.revokeObjectURL(link.href);
  }
  return <div className="management-page"><div className="page-heading"><div><div className="eyebrow">INSIGHTS</div><h1>Library reports</h1><p>A clear snapshot of your collection and circulation.</p></div><button className="button button-secondary" onClick={downloadCsv} disabled={!report}><Download size={16} /> Export CSV</button></div>
    {error && <div role="alert" className="error-banner"><AlertCircle size={17} />{error}<button onClick={load} className="retry-button"><RefreshCw size={15} /> Retry</button></div>}
    <div className="report-grid">{metrics.map(({ key, label, icon: Icon, tone }) => <article className="stat-card report-stat" key={key}><span className={`stat-icon ${tone}`}><Icon size={19} /></span><div className="stat-title">{label}</div><div className="stat-value">{loading ? '…' : report?.[key]?.toLocaleString() ?? '—'}</div><div className="stat-note">Current database totals</div></article>)}</div>
    <section className="panel report-panel"><div className="panel-heading"><div><h2>Collection summary</h2><p>Live totals from your library records</p></div><span className="live-tag"><span /> LIVE</span></div><div className="report-table">{metrics.map(({ key, label, icon: Icon, tone }) => <div className="report-row" key={key}><span className={`report-icon ${tone}`}><Icon size={17} /></span><strong>{label}</strong><span>{loading ? 'Loading...' : report?.[key]?.toLocaleString() ?? '—'}</span></div>)}</div><div className="panel-footer"><span>Generated from live library data</span><button className="text-link report-refresh" onClick={load}><RefreshCw size={14} /> Refresh report</button></div></section>
  </div>;
}
