import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, Plus, RotateCcw, Save, Search, ShieldCheck, Users, X } from 'lucide-react';
import { domains, products } from '../data/mockData';
import type { Product } from '../data/models';
import { API_BASE } from '../context/AuthContext';
import type { Action, Permission, User } from '../context/AuthContext';
import './AdminUsersPage.css';

const actionLabels: { key: Action; label: string }[] = [
  { key: 'workflow', label: 'View workflow' },
  { key: 'website', label: 'Visit website' },
  { key: 'demo', label: 'Watch demo' },
  { key: 'deck', label: 'View deck' },
  { key: 'resources', label: 'View resources' }
];
const columnLabels: Record<Action, string> = {
  workflow: 'Workflow', website: 'Website', demo: 'Demo', deck: 'Deck', resources: 'Resources'
};
type PermissionKey = keyof Omit<Permission, 'productId'>;
const permissionColumns: { key: PermissionKey; label: string }[] = [
  { key: 'visible', label: 'Visible' },
  ...actionLabels.map(action => ({ key: action.key, label: columnLabels[action.key] }))
];
const categoryOrder = ['security', 'compliance', 'retail', 'supply-chain', 'finance', 'insurance', 'telecom', 'edtech'];
const categories = categoryOrder.flatMap(id => {
  const domain = domains.find(item => item.id === id);
  return domain && products.some(product => product.domainId === id)
    ? [{ id, label: id === 'security' ? 'Security' : domain.name }]
    : [];
});

const defaultPermission = (productId: string): Permission => ({
  productId, visible: true, workflow: false, website: false, demo: false, deck: false, resources: false
});

const permissionsFor = (user: User) => products.map(product =>
  user.permissions?.find(item => item.productId === product.id) || defaultPermission(product.id)
);

const supportedActions = (product: Product) => {
  const customPage = product.id === 'edtech-01' || product.id === 'edtech-02';
  return actionLabels.filter(({ key }) => {
    if (key === 'workflow') return Boolean(product.workflowSteps?.length || customPage);
    if (key === 'website') return Boolean(product.siteUrl || customPage);
    if (key === 'demo') return Boolean(product.demoUrl || customPage);
    if (key === 'deck') return Boolean(product.deckUrl || customPage);
    return Boolean(product.resourcesUrl);
  });
};

async function usersRequest(path: string, method = 'GET', body?: object) {
  const response = await fetch(`${API_BASE}/api/users${path}`, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed. Please try again.');
  return data;
}

type Dialog = 'create' | 'password' | null;
type Notice = { text: string; type: 'success' | 'error' } | null;

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState('');
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [memberSearch, setMemberSearch] = useState('');
  const [solutionSearch, setSolutionSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [dialog, setDialog] = useState<Dialog>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);
  const dialogTrigger = useRef<HTMLElement | null>(null);

  const members = useMemo(() => users.filter(user => user.role === 'member'), [users]);
  const selected = members.find(user => user.id === selectedId);
  const baseline = selected ? permissionsFor(selected) : [];
  const changedCount = baseline.filter((before, index) => {
    const after = permissions[index];
    return after && actionLabels.some(({ key }) => before[key] !== after[key]) || Boolean(after && before.visible !== after.visible);
  }).length;
  const dirty = changedCount > 0;
  const visibleCount = permissions.filter(permission => permission.visible).length;
  const filteredMembers = members.filter(user =>
    `${user.name} ${user.email}`.toLowerCase().includes(memberSearch.trim().toLowerCase())
  );
  const solutionQuery = solutionSearch.trim().toLowerCase();
  const categoryProducts = selectedCategory === 'all' ? products : products.filter(product => product.domainId === selectedCategory);
  const matchingProducts = categoryProducts.filter(product =>
    !solutionQuery || `${product.name} ${product.category} ${product.domainId}`.toLowerCase().includes(solutionQuery)
  );
  const categoryVisible = categoryProducts.filter(product => permissions.find(row => row.productId === product.id)?.visible).length;

  useEffect(() => {
    let active = true;
    usersRequest('/').then(data => {
      if (!active) return;
      const loaded = data.users as User[];
      setUsers(loaded);
      const first = loaded.find(user => user.role === 'member');
      if (first) {
        setSelectedId(first.id);
        setPermissions(permissionsFor(first));
      }
    }).catch(error => {
      if (active) setNotice({ text: error.message, type: 'error' });
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!dialog) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) setDialog(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      dialogTrigger.current?.focus();
    };
  }, [dialog, busy]);

  const chooseMember = (user: User) => {
    if (user.id === selectedId) return;
    if (dirty && !window.confirm('Discard unsaved permission changes?')) return;
    setSelectedId(user.id);
    setPermissions(permissionsFor(user));
    setSelectedCategory('all');
    setSolutionSearch('');
    setNotice(null);
  };

  const openDialog = (next: Exclude<Dialog, null>) => {
    if (next === 'create' && dirty && !window.confirm('Discard unsaved permission changes?')) return;
    dialogTrigger.current = document.activeElement as HTMLElement;
    setName(''); setEmail(''); setPassword(''); setConfirmPassword('');
    setShowPassword(false); setShowConfirmPassword(false);
    setNotice(null);
    setDialog(next);
  };

  const setFlag = (productId: string, key: PermissionKey) => {
    setPermissions(current => current.map(row => row.productId === productId ? { ...row, [key]: !row[key] } : row));
    setNotice(null);
  };

  const columnTargets = (key: PermissionKey, rows: Permission[]) => matchingProducts.filter(product => {
    if (key === 'visible') return true;
    const row = rows.find(item => item.productId === product.id);
    return Boolean(row?.visible && supportedActions(product).some(action => action.key === key));
  }).map(product => product.id);

  const toggleColumn = (key: PermissionKey) => {
    setPermissions(current => {
      const targets = new Set(columnTargets(key, current));
      if (!targets.size) return current;
      const turnOn = current.some(row => targets.has(row.productId) && !row[key]);
      return current.map(row => targets.has(row.productId) ? { ...row, [key]: turnOn } : row);
    });
    setNotice(null);
  };

  const setDomainVisibility = (domainId: string, visible: boolean) => {
    const ids = new Set(products.filter(product => product.domainId === domainId).map(product => product.id));
    setPermissions(current => current.map(row => ids.has(row.productId) ? { ...row, visible } : row));
    setNotice(null);
  };

  const chooseCategory = (id: string) => {
    setSelectedCategory(id);
    setSolutionSearch('');
  };

  const createMember = async (event: FormEvent) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      setNotice({ text: 'Passwords do not match.', type: 'error' });
      return;
    }
    setBusy(true); setNotice(null);
    try {
      const { user } = await usersRequest('/', 'POST', { name, email, password });
      setUsers(current => [user, ...current]);
      setSelectedId(user.id);
      setPermissions(permissionsFor(user));
      setSelectedCategory('all');
      setMemberSearch('');
      setDialog(null);
      setNotice({ text: `${user.name} was created. Solutions are visible by default; choose any extra actions below.`, type: 'success' });
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Could not create member.', type: 'error' });
    } finally { setBusy(false); }
  };

  const savePermissions = async () => {
    if (!selected || !dirty) return;
    setBusy(true); setNotice(null);
    try {
      const { user } = await usersRequest(`/${selected.id}/permissions`, 'PUT', { permissions });
      setUsers(current => current.map(item => item.id === user.id ? user : item));
      setPermissions(permissionsFor(user));
      setNotice({ text: 'Permissions saved. The member will see the changes after refreshing their page.', type: 'success' });
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Could not save permissions.', type: 'error' });
    } finally { setBusy(false); }
  };

  const resetPassword = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected) return;
    if (password !== confirmPassword) {
      setNotice({ text: 'Passwords do not match.', type: 'error' });
      return;
    }
    setBusy(true); setNotice(null);
    try {
      await usersRequest(`/${selected.id}/password`, 'PUT', { password });
      setDialog(null);
      setNotice({ text: `Password updated for ${selected.name}.`, type: 'success' });
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Could not update password.', type: 'error' });
    } finally { setBusy(false); }
  };

  return <div className="admin-page">
    <header className="admin-page-header">
      <div>
        <div className="admin-eyebrow"><ShieldCheck size={15} /> Access management</div>
        <h1>Users & Permissions</h1>
        <p>Choose the solutions each member can see and the actions they can use.</p>
      </div>
      <button className="admin-button admin-button-primary" onClick={() => openDialog('create')}><Plus size={18} /> Add member</button>
    </header>

    {notice && <div className={`admin-notice admin-notice-${notice.type}`} role="status">{notice.text}</div>}

    <div className="admin-workspace">
      <aside className="admin-members-panel" aria-label="Members">
        <div className="admin-panel-heading"><div><h2>Members</h2><span>{members.length} total</span></div></div>
        <label className="admin-search">
          <Search size={17} aria-hidden="true" />
          <span className="admin-visually-hidden">Search members</span>
          <input type="search" placeholder="Search name or email" value={memberSearch} onChange={event => setMemberSearch(event.target.value)} />
        </label>
        <div className="admin-member-list">
          {loading ? <p className="admin-list-message">Loading members...</p> : filteredMembers.length ? filteredMembers.map(user =>
            <button key={user.id} className={`admin-member ${user.id === selectedId ? 'is-selected' : ''}`} onClick={() => chooseMember(user)} aria-current={user.id === selectedId ? 'true' : undefined}>
              <span className="admin-avatar">{user.name.trim().charAt(0).toUpperCase() || 'M'}</span>
              <span className="admin-member-info"><strong>{user.name}</strong><small>{user.email}</small></span>
            </button>
          ) : <p className="admin-list-message">{members.length ? 'No members match your search.' : 'No members yet. Add your first member.'}</p>}
        </div>
      </aside>

      <section className="admin-detail-panel" aria-label="Member permissions">
        {selected ? <>
          <div className="admin-member-header">
            <div className="admin-member-identity"><span className="admin-avatar admin-avatar-large">{selected.name.trim().charAt(0).toUpperCase() || 'M'}</span>
              <div><div className="admin-member-title"><h2>{selected.name}</h2><span className="admin-role">Member</span></div><p>{selected.email}</p></div>
            </div>
            <button className="admin-button admin-button-secondary" onClick={() => openDialog('password')}><KeyRound size={16} /> Reset password</button>
          </div>

          <div className="admin-permission-intro">
            <div><h3>Solution access</h3><p>{visibleCount} of {products.length} solutions visible. Select an action to grant access.</p></div>
            <label className="admin-search admin-solution-search"><Search size={17} aria-hidden="true" /><span className="admin-visually-hidden">Search solutions</span>
              <input type="search" placeholder="Find a solution" value={solutionSearch} onChange={event => setSolutionSearch(event.target.value)} />
            </label>
          </div>

          <div className="admin-category-tabs" role="tablist" aria-label="Solution category">
            <button type="button" role="tab" aria-selected={selectedCategory === 'all'} className={selectedCategory === 'all' ? 'is-active' : ''} onClick={() => chooseCategory('all')}>All</button>
            {categories.map(category => <button key={category.id} type="button" role="tab" aria-selected={selectedCategory === category.id} className={selectedCategory === category.id ? 'is-active' : ''} onClick={() => chooseCategory(category.id)}>{category.label}</button>)}
          </div>

          <div className="admin-category-toolbar">
            <span>{matchingProducts.length} solution{matchingProducts.length === 1 ? '' : 's'}{selectedCategory !== 'all' ? ` · ${categoryVisible} visible` : ''}</span>
            {selectedCategory !== 'all' && <button className="admin-text-button" onClick={() => setDomainVisibility(selectedCategory, categoryVisible !== categoryProducts.length)}>
              {categoryVisible === categoryProducts.length ? 'Hide all in category' : 'Show all in category'}
            </button>}
          </div>

          <div className="admin-permission-table-wrap"><table className="admin-permission-table">
            <thead><tr><th scope="col">Solution</th>
              {permissionColumns.map(column => {
                const targets = columnTargets(column.key, permissions);
                const allOn = targets.length > 0 && targets.every(id => permissions.find(row => row.productId === id)?.[column.key]);
                const actionText = allOn ? 'Turn off' : 'Turn on';
                return <th key={column.key} scope="col"><button type="button" className="admin-column-button" aria-pressed={allOn} aria-label={`${actionText} ${column.label} for all shown solutions`} title={`${actionText} ${column.label} for all shown solutions`} disabled={!targets.length} onClick={() => toggleColumn(column.key)}>
                  <span>{column.label}</span>
                </button></th>;
              })}
            </tr></thead>
            <tbody>{matchingProducts.map(product => {
              const row = permissions.find(item => item.productId === product.id) || defaultPermission(product.id);
              const available = new Set(supportedActions(product).map(action => action.key));
              return <tr key={product.id} className={!row.visible ? 'is-hidden' : undefined}>
                <th scope="row"><strong>{product.name}</strong><small>{categories.find(category => category.id === product.domainId)?.label || product.domainId}</small></th>
                <td><label className="admin-cell-toggle"><input type="checkbox" checked={row.visible} onChange={() => setFlag(product.id, 'visible')} aria-label={`${product.name}: Visible`} /><span className="admin-switch" /></label></td>
                {actionLabels.map(action => <td key={action.key}>
                  {available.has(action.key) ? <label className="admin-cell-toggle"><input type="checkbox" checked={row[action.key]} disabled={!row.visible} onChange={() => setFlag(product.id, action.key)} aria-label={`${product.name}: ${action.label}`} /><span className="admin-switch" /></label>
                    : <span className="admin-not-available" aria-label="Not available">—</span>}
                </td>)}
              </tr>;
            })}</tbody>
          </table>
            {!matchingProducts.length && <div className="admin-empty-search">No solutions match your search in this category.</div>}
          </div>

          <div className="admin-save-bar">
            <span>{dirty ? `${changedCount} solution${changedCount === 1 ? '' : 's'} with unsaved changes` : 'All changes saved'}</span>
            <div><button className="admin-button admin-button-quiet" disabled={!dirty || busy} onClick={() => selected && setPermissions(permissionsFor(selected))}><RotateCcw size={16} /> Discard</button>
              <button className="admin-button admin-button-primary" disabled={!dirty || busy} onClick={savePermissions}><Save size={16} /> {busy ? 'Saving...' : 'Save changes'}</button></div>
          </div>
        </> : <div className="admin-empty-detail"><Users size={32} /><h2>{loading ? 'Loading members...' : 'Select a member'}</h2><p>{loading ? 'Please wait a moment.' : 'Choose a member from the list to manage their access.'}</p></div>}
      </section>
    </div>

    {dialog && <div className="admin-dialog-backdrop" onMouseDown={event => { if (event.target === event.currentTarget && !busy) setDialog(null); }}>
      <div className="admin-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-dialog-title">
        <div className="admin-dialog-header"><div><h2 id="admin-dialog-title">{dialog === 'create' ? 'Add member' : 'Reset password'}</h2>
          <p>{dialog === 'create' ? 'Create a login for a new member.' : `Set a new password for ${selected?.name}.`}</p></div>
          <button className="admin-icon-button" aria-label="Close dialog" onClick={() => setDialog(null)} disabled={busy}><X size={20} /></button>
        </div>
        <form onSubmit={dialog === 'create' ? createMember : resetPassword}>
          {dialog === 'create' && <><label className="admin-field">Full name<input autoFocus required maxLength={120} value={name} onChange={event => setName(event.target.value)} placeholder="e.g. Ravi Kumar" /></label>
            <label className="admin-field">Email address<input required type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="name@company.com" /></label></>}
          <div className="admin-field"><label htmlFor="admin-password">{dialog === 'create' ? 'Password' : 'New password'}</label>
            <div className="admin-password-field"><input id="admin-password" autoFocus={dialog === 'password'} required type={showPassword ? 'text' : 'password'} minLength={8} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters" />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
          </div>
          <div className="admin-field"><label htmlFor="admin-confirm-password">Confirm password</label>
            <div className="admin-password-field"><input id="admin-confirm-password" required type={showConfirmPassword ? 'text' : 'password'} minLength={8} autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} />
              <button type="button" aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'} aria-pressed={showConfirmPassword} onClick={() => setShowConfirmPassword(value => !value)}>{showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
          </div>
          {notice?.type === 'error' && <p className="admin-dialog-error" role="alert">{notice.text}</p>}
          <div className="admin-dialog-actions"><button type="button" className="admin-button admin-button-secondary" onClick={() => setDialog(null)} disabled={busy}>Cancel</button>
            <button className="admin-button admin-button-primary" disabled={busy}>{busy ? 'Saving...' : dialog === 'create' ? 'Create member' : 'Update password'}</button></div>
        </form>
      </div>
    </div>}
  </div>;
}
