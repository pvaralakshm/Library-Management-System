import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, BookPlus, Pencil, Plus, Search, Trash2, Users, X } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';

const configs = {
  books: {
    title: 'Book collection', singular: 'book', endpoint: '/books', icon: BookPlus,
    emptyTitle: 'No books in your collection', emptyText: 'Add your first book to start building your library catalog.',
    fields: [
      { key: 'title', label: 'Book title', required: true, placeholder: 'e.g. The Midnight Library' },
      { key: 'author', label: 'Author', required: true, placeholder: 'e.g. Matt Haig' },
      { key: 'isbn', label: 'ISBN', required: true, placeholder: '978-0-00-000000-0' },
      { key: 'category', label: 'Category', required: true, type: 'select', options: ['Fiction', 'Non-fiction', 'Science', 'History', 'Technology', 'Biography', 'Other'] },
      { key: 'totalCopies', label: 'Total copies', required: true, type: 'number', min: 1 },
    ],
    columns: [
      { key: 'title', label: 'TITLE', render: (row) => <div className="table-book"><span className="table-book-icon"><BookPlus size={16} /></span><span><strong>{row.title}</strong><small>{row.author}</small></span></div> },
      { key: 'isbn', label: 'ISBN' }, { key: 'category', label: 'CATEGORY', render: (row) => <span className="category-chip">{row.category}</span> },
      { key: 'availableCopies', label: 'AVAILABLE', render: (row) => <span className="availability-count">{row.availableCopies} <small>/ {row.totalCopies}</small></span> },
    ],
    search: (row, value) => [row.title, row.author, row.isbn].some((v) => v?.toLowerCase().includes(value)),
  },
  students: {
    title: 'Students', singular: 'student', endpoint: '/students', icon: Users,
    emptyTitle: 'No students registered', emptyText: 'Add your first student to begin managing library members.',
    fields: [
      { key: 'name', label: 'Full name', required: true, placeholder: 'Student name' },
      { key: 'studentCode', label: 'Student ID', required: true, placeholder: 'e.g. STU-1042' },
      { key: 'email', label: 'Email address', required: true, type: 'email', placeholder: 'student@school.edu' },
      { key: 'phone', label: 'Phone number', required: false, placeholder: '+1 (555) 000-0000' },
      { key: 'course', label: 'Course / department', required: false, placeholder: 'e.g. Computer Science' },
    ],
    columns: [
      { key: 'name', label: 'STUDENT', render: (row) => <div className="table-book"><span className="student-table-avatar">{row.name?.charAt(0)?.toUpperCase()}</span><span><strong>{row.name}</strong><small>{row.studentCode}</small></span></div> },
      { key: 'email', label: 'EMAIL' }, { key: 'course', label: 'COURSE', render: (row) => row.course || '—' }, { key: 'phone', label: 'PHONE', render: (row) => row.phone || '—' },
    ],
    search: (row, value) => [row.name, row.studentCode, row.email].some((v) => v?.toLowerCase().includes(value)),
  },
};

function EditDialog({ config, initial, onClose, onSave, saving }) {
  const [values, setValues] = useState(() => Object.fromEntries(config.fields.map((field) => [field.key, initial?.[field.key] ?? ''])));
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    const copies = Number(values.totalCopies);
    if (config.endpoint === '/books' && initial && copies < initial.totalCopies - initial.availableCopies) { setError('Total copies cannot be lower than the number currently on loan.'); return; }
    try { await onSave({ ...values, ...(config.endpoint === '/books' ? { totalCopies: copies } : {}) }); }
    catch (e) { setError(getErrorMessage(e)); }
  }
  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><div className="dialog-head"><div><span className="eyebrow">{initial ? 'UPDATE RECORD' : 'NEW RECORD'}</span><h2 id="dialog-title">{initial ? 'Edit' : 'Add'} {config.singular}</h2></div><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button></div><form onSubmit={submit} className="record-form" noValidate>{error && <div role="alert" className="form-alert">{error}</div>}<div className="form-grid">{config.fields.map((field) => <label key={field.key} className={`field-label form-field ${field.key === 'title' || field.key === 'name' ? 'field-wide' : ''}`}>{field.label}{field.type === 'select' ? <select className="form-input" required={field.required} value={values[field.key]} onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}><option value="">Select category</option>{field.options.map((option) => <option key={option}>{option}</option>)}</select> : <input className="form-input" required={field.required} type={field.type || 'text'} min={field.min} placeholder={field.placeholder} value={values[field.key]} onChange={(e) => setValues({ ...values, [field.key]: e.target.value })} />}</label>)}</div><div className="dialog-actions"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? <><span className="spinner" /> Saving...</> : initial ? 'Save changes' : `Add ${config.singular}`}</button></div></form></section></div>;
}

export default function Management({ type }) {
  const config = configs[type];
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(undefined);
  async function load() {
    setLoading(true); setError('');
    try { const response = await api.get(config.endpoint); setRows(response.data); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [config.endpoint]);
  const filtered = useMemo(() => rows.filter((row) => config.search(row, query.trim().toLowerCase()) && (type !== 'books' || category === 'All categories' || row.category === category)), [rows, query, category, type]);
  async function save(values) {
    setSaving(true);
    try {
      if (editing?.id) await api.put(`${config.endpoint}/${editing.id}`, values);
      else await api.post(config.endpoint, values);
      setEditing(undefined); await load();
    } finally { setSaving(false); }
  }
  async function remove(row) {
    if (!window.confirm(`Delete ${config.singular} “${type === 'books' ? row.title : row.name}”? This action cannot be undone.`)) return;
    setError('');
    try { await api.delete(`${config.endpoint}/${row.id}`); await load(); }
    catch (e) { setError(getErrorMessage(e)); }
  }
  const Icon = config.icon;
  return <div className="management-page"><div className="page-heading"><div><div className="eyebrow">LIBRARY MANAGEMENT</div><h1>{config.title}</h1><p>{type === 'books' ? 'Catalog, organize, and keep track of your library collection.' : 'Manage your registered library members.'}</p></div><button className="button button-primary" onClick={() => setEditing(null)}><Plus size={17} /> Add {config.singular}</button></div>
    <section className="panel records-panel"><div className="records-toolbar"><div><h2>All {type}</h2><span className="records-count">{loading ? 'Loading...' : `${rows.length} ${rows.length === 1 ? 'record' : 'records'}`}</span></div><div className="records-filters"><label className="records-search"><Search size={16} /><input placeholder={type === 'books' ? 'Search title, author, ISBN...' : 'Search name, ID, email...'} value={query} onChange={(e) => setQuery(e.target.value)} /><kbd>/</kbd></label>{type === 'books' && <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)}><option>All categories</option>{configs.books.fields.find((field) => field.key === 'category').options.map((option) => <option key={option}>{option}</option>)}</select>}</div></div>
      {error && <div role="alert" className="error-banner table-error"><AlertCircle size={16} />{error}<button onClick={load} className="retry-button">Retry</button></div>}
      {loading ? <div className="loading-state table-loading"><span className="spinner dark-spinner" /> Loading {type}...</div> : error && !rows.length ? <div className="empty-state records-empty"><span className="empty-icon"><AlertCircle size={20} /></span><strong>Couldn’t load {type}</strong><span>Records are unavailable until the library API responds.</span></div> : filtered.length ? <div className="table-scroll"><table className="data-table"><thead><tr>{config.columns.map((column) => <th key={column.key}>{column.label}</th>)}<th className="actions-heading">ACTIONS</th></tr></thead><tbody>{filtered.map((row) => <tr key={row.id}>{config.columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : row[column.key] || '—'}</td>)}<td><div className="row-actions"><button className="row-action" title={`Edit ${config.singular}`} onClick={() => setEditing(row)}><Pencil size={15} /></button><button className="row-action delete-action" title={`Delete ${config.singular}`} onClick={() => remove(row)}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div> : <div className="empty-state records-empty"><span className="empty-icon"><Icon size={20} /></span><strong>{query || category !== 'All categories' ? 'No matching records' : config.emptyTitle}</strong><span>{query || category !== 'All categories' ? 'Try another search or filter.' : config.emptyText}</span>{!query && <button className="text-link empty-add" onClick={() => setEditing(null)}><Plus size={15} /> Add {config.singular}</button>}</div>}
      <div className="panel-footer"><span>{filtered.length} {filtered.length === 1 ? 'result' : 'results'}</span><span>Changes are saved to your library database</span></div>
    </section>
    {editing !== undefined && <EditDialog config={config} initial={editing} onClose={() => setEditing(undefined)} onSave={save} saving={saving} />}
  </div>;
}
