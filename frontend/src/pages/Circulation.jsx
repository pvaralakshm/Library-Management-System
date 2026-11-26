import { useEffect, useState } from 'react';
import { AlertCircle, ArrowDownToLine, BookOpen, Check, Clock3, Plus, RefreshCw, RotateCcw } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';

export default function Circulation() {
  const [issues, setIssues] = useState([]);
  const [books, setBooks] = useState([]);
  const [students, setStudents] = useState([]);
  const [returns, setReturns] = useState([]);
  const [tab, setTab] = useState('issued');
  const [dialog, setDialog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [values, setValues] = useState({ studentId: '', bookId: '', issueDate: new Date().toISOString().slice(0, 10), dueDate: '' });
  async function load() {
    setLoading(true); setError('');
    try {
      const [issueResult, bookResult, studentResult, returnResult] = await Promise.all([api.get('/issues'), api.get('/books'), api.get('/students'), api.get('/returns')]);
      setIssues(issueResult.data); setBooks(bookResult.data); setStudents(studentResult.data); setReturns(returnResult.data);
    } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function issueBook(event) {
    event.preventDefault(); setSaving(true); setError('');
    try { await api.post('/issues', values); setDialog(false); setValues({ ...values, studentId: '', bookId: '' }); await load(); }
    catch (e) { setError(getErrorMessage(e)); } finally { setSaving(false); }
  }
  async function returnBook(issue) {
    if (!window.confirm(`Confirm return of “${issue.bookTitle}” from ${issue.studentName}?`)) return;
    setError('');
    try { await api.post('/returns', { issueId: issue.id, returnDate: new Date().toISOString().slice(0, 10) }); await load(); }
    catch (e) { setError(getErrorMessage(e)); }
  }
  const rows = tab === 'issued' ? issues : returns;
  return <div className="management-page"><div className="page-heading"><div><div className="eyebrow">CIRCULATION DESK</div><h1>Book circulation</h1><p>Keep track of checkouts, due dates, and returned books.</p></div><button className="button button-primary" onClick={() => { setError(''); setDialog(true); }}><Plus size={17} /> Issue a book</button></div>
    {error && <div role="alert" className="error-banner"><AlertCircle size={17} />{error}<button className="retry-button" onClick={load}><RefreshCw size={15} /> Retry</button></div>}
    <div className="circulation-summary"><div className="summary-card"><span className="summary-card-icon summary-amber"><BookOpen size={18} /></span><span><small>Currently issued</small><strong>{loading ? '—' : issues.length}</strong></span></div><div className="summary-card"><span className="summary-card-icon summary-red"><Clock3 size={18} /></span><span><small>Overdue books</small><strong>{loading ? '—' : issues.filter((item) => item.status === 'OVERDUE').length}</strong></span></div><div className="summary-card"><span className="summary-card-icon summary-green"><RotateCcw size={18} /></span><span><small>Returns recorded</small><strong>{loading ? '—' : returns.length}</strong></span></div></div>
    <section className="panel records-panel"><div className="circulation-tabs"><button className={tab === 'issued' ? 'tab-active' : ''} onClick={() => setTab('issued')}><ArrowDownToLine size={16} /> Current issues <span>{issues.length}</span></button><button className={tab === 'returns' ? 'tab-active' : ''} onClick={() => setTab('returns')}><Check size={16} /> Return history <span>{returns.length}</span></button></div>
      {loading ? <div className="loading-state table-loading"><span className="spinner dark-spinner" /> Loading circulation records...</div> : error && !rows.length ? <div className="empty-state records-empty"><span className="empty-icon"><AlertCircle size={20} /></span><strong>Circulation data unavailable</strong><span>Records are unavailable until the library API responds.</span></div> : rows.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>BOOK</th><th>STUDENT</th><th>{tab === 'issued' ? 'ISSUE DATE' : 'RETURN DATE'}</th><th>{tab === 'issued' ? 'DUE DATE' : 'FINE'}</th><th>STATUS</th>{tab === 'issued' && <th>ACTION</th>}</tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td><div className="table-book"><span className="table-book-icon"><BookOpen size={16} /></span><strong>{row.bookTitle || '—'}</strong></div></td><td>{row.studentName || '—'}</td><td>{row.issueDate || row.returnDate || '—'}</td><td>{tab === 'issued' ? row.dueDate : `$${Number(row.fine || 0).toFixed(2)}`}</td><td><span className={`activity-status ${row.status === 'OVERDUE' ? 'status-overdue' : ''}`}>{tab === 'returns' ? 'returned' : (row.status || 'ISSUED').toLowerCase()}</span></td>{tab === 'issued' && <td><button className="return-button" onClick={() => returnBook(row)}><RotateCcw size={14} /> Return</button></td>}</tr>)}</tbody></table></div> : <div className="empty-state records-empty"><span className="empty-icon"><BookOpen size={20} /></span><strong>No {tab === 'issued' ? 'active checkouts' : 'returns recorded'}</strong><span>{tab === 'issued' ? 'Issue a book to a student to see it listed here.' : 'Returned books and any applicable fines will appear here.'}</span></div>}
      <div className="panel-footer"><span>{rows.length} records</span><span>Loan period and fine policy configured by your library</span></div>
    </section>
    {dialog && <div className="modal-backdrop"><section className="dialog-card" role="dialog" aria-modal="true"><div className="dialog-head"><div><span className="eyebrow">NEW CHECKOUT</span><h2>Issue a book</h2></div><button className="icon-btn" onClick={() => setDialog(false)} aria-label="Close">×</button></div><form className="record-form" onSubmit={issueBook}><div className="form-grid"><label className="field-label form-field field-wide">Student<select className="form-input" required value={values.studentId} onChange={(e) => setValues({ ...values, studentId: e.target.value })}><option value="">Select student</option>{students.map((student) => <option key={student.id} value={student.id}>{student.name} — {student.studentCode}</option>)}</select></label><label className="field-label form-field field-wide">Available book<select className="form-input" required value={values.bookId} onChange={(e) => setValues({ ...values, bookId: e.target.value })}><option value="">Select an available book</option>{books.filter((book) => book.availableCopies > 0).map((book) => <option key={book.id} value={book.id}>{book.title} ({book.availableCopies} available)</option>)}</select>{books.length > 0 && books.every((book) => book.availableCopies === 0) && <small className="field-hint">No books are currently available to issue.</small>}</label><label className="field-label form-field">Issue date<input className="form-input" type="date" required value={values.issueDate} onChange={(e) => setValues({ ...values, issueDate: e.target.value })} /></label><label className="field-label form-field">Due date<input className="form-input" type="date" required min={values.issueDate} value={values.dueDate} onChange={(e) => setValues({ ...values, dueDate: e.target.value })} /></label></div><div className="dialog-actions"><button type="button" className="button button-secondary" onClick={() => setDialog(false)}>Cancel</button><button className="button button-primary" disabled={saving || !books.some((book) => book.availableCopies > 0)}>{saving ? <><span className="spinner" /> Issuing...</> : 'Confirm issue'}</button></div></form></section></div>}
  </div>;
}
