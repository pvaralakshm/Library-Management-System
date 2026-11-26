import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, CheckCircle2, Clock3, RotateCcw, Users, AlertCircle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api';

function StatCard({ title, value, note, icon: Icon, tone, trend }) {
  return <article className="stat-card"><div className="stat-top"><span className={`stat-icon ${tone}`}><Icon size={19} strokeWidth={1.8} /></span><span className={`stat-trend ${trend?.down ? 'trend-down' : ''}`}>{trend?.down ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}{trend?.label || 'Live'}</span></div><div className="stat-title">{title}</div><div className="stat-value">{value ?? '—'}</div><div className="stat-note">{note}</div></article>;
}

function dateLabel(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(value));
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  async function load() {
    setLoading(true); setError('');
    try { const result = await api.get('/dashboard'); setData(result.data); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  const activities = data?.recentActivities || [];

  return <div className="dashboard-page">
    <div className="page-heading"><div><div className="eyebrow">OVERVIEW</div><h1>Good morning, Admin <span className="wave">✦</span></h1><p>Here’s what’s happening at your library today.</p></div><button className="button button-secondary date-button"><CalendarDays size={16} /> Today <span className="date-dot" /></button></div>
    {error && <div role="alert" className="error-banner"><AlertCircle size={17} /><span>{error} Check that the library API is running, then retry.</span><button onClick={load} className="retry-button"><RefreshCw size={15} /> Retry</button></div>}
    <div className="stats-grid">
      <StatCard title="Total books" value={loading ? '…' : data?.totalBooks?.toLocaleString()} note="Across all categories" icon={BookOpen} tone="blue" trend={{ label: 'Collection' }} />
      <StatCard title="Total students" value={loading ? '…' : data?.totalStudents?.toLocaleString()} note="Registered members" icon={Users} tone="violet" trend={{ label: 'Members' }} />
      <StatCard title="Books issued" value={loading ? '…' : data?.issuedBooks?.toLocaleString()} note="Currently on loan" icon={RotateCcw} tone="amber" trend={{ label: 'In circulation' }} />
      <StatCard title="Available books" value={loading ? '…' : data?.availableBooks?.toLocaleString()} note="Ready to be borrowed" icon={CheckCircle2} tone="green" trend={{ label: 'In library' }} />
    </div>
    <div className="overview-grid">
      <section className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest book checkouts from your library</p></div><Link to="/circulation" className="text-link">View all <ArrowRight size={15} /></Link></div>
        {loading ? <div className="loading-state"><span className="spinner dark-spinner" /> Loading activities...</div> : error && !data ? <div className="empty-state"><span className="empty-icon"><AlertCircle size={20} /></span><strong>Activity unavailable</strong><span>Connect to the library API to load recent issues.</span></div> : activities.length ? <div className="activity-list">{activities.slice(0, 5).map((item, index) => <div className="activity-row" key={item.id || index}><span className={`activity-book-icon activity-tone-${index % 4}`}><BookOpen size={17} /></span><div className="activity-main"><strong>{item.bookTitle}</strong><span>{item.studentName} <span className="activity-separator">·</span> {item.action || 'Borrowed a book'}</span></div><div className="activity-date">{dateLabel(item.issueDate || item.createdAt)}</div><span className={`activity-status ${item.status === 'OVERDUE' ? 'status-overdue' : ''}`}>{(item.status || 'ISSUED').toLowerCase()}</span></div>)}</div> : <div className="empty-state"><span className="empty-icon"><BookOpen size={20} /></span><strong>No activity yet</strong><span>Book issues will appear here as they happen.</span></div>}
        <div className="panel-footer"><span>Showing latest records</span><Link to="/circulation">Go to circulation <ArrowRight size={14} /></Link></div>
      </section>
      <section className="panel availability-panel"><div className="panel-heading"><div><h2>Collection health</h2><p>At-a-glance availability</p></div><span className="mini-calendar"><Clock3 size={16} /></span></div>
        {loading ? <div className="loading-state"><span className="spinner dark-spinner" /> Loading...</div> : !data ? <div className="empty-state"><span className="empty-icon"><AlertCircle size={20} /></span><strong>Collection data unavailable</strong><span>Try again after the library API is running.</span></div> : <><div className="availability-total"><strong>{data.totalBooks.toLocaleString()}</strong><span>total copies</span></div><div className="availability-bar"><span style={{ width: `${data.totalBooks ? Math.min(100, (data.availableBooks / data.totalBooks) * 100) : 0}%` }} /></div><div className="availability-legend"><div><span className="legend-dot available-dot" />Available <strong>{data.availableBooks}</strong></div><div><span className="legend-dot issued-dot" />On loan <strong>{data.issuedBooks}</strong></div></div><div className="overdue-callout"><span className="overdue-icon"><Clock3 size={16} /></span><div><strong>{data.overdueBooks} overdue books</strong><span>Need attention from your team</span></div><Link to="/circulation" aria-label="View overdue books"><ArrowRight size={16} /></Link></div></>}
      </section>
    </div>
    <div className="quick-actions"><div><span className="eyebrow">QUICK ACTIONS</span><h2>Keep things moving</h2></div><div className="quick-action-buttons"><Link to="/books" className="quick-action"><span className="quick-icon quick-blue"><BookOpen size={17} /></span><span><strong>Add a new book</strong><small>Grow your collection</small></span><ArrowRight size={16} /></Link><Link to="/students" className="quick-action"><span className="quick-icon quick-purple"><Users size={17} /></span><span><strong>Register a student</strong><small>Welcome a new member</small></span><ArrowRight size={16} /></Link></div></div>
  </div>;
}
