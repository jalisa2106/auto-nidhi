import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useEffect, useState, useCallback, useRef } from 'react'
import {
  LayoutDashboard, FolderOpen, ArrowDownToLine, ArrowUpFromLine,
  Receipt, ShieldCheck, Wallet, Landmark, BadgePercent,
  LogOut, BellRing, Settings, Menu, User, ChevronDown,
} from 'lucide-react'
import logoDark from '../../assets/AutoNidhi Logo 1.png'
import NotificationPanel from '../../components/app/NotificationPanel'
import { unreadCount, subscribe, fetchNotifications } from '../../store/notificationStore'

interface NavItem { to: string; label: string; icon: React.ComponentType<{ size?: number }> }
interface NavGroup { title: string; items: NavItem[] }

const accountantNav: NavGroup[] = [
  {
    title: 'Overview', items: [
      { to: '/accountant/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/accountant/files',     label: 'Files',     icon: FolderOpen },
    ],
  },
  {
    title: 'Finance', items: [
      { to: '/accountant/payments/in',         label: 'Payment IN',         icon: ArrowDownToLine  },
      { to: '/accountant/payments/out',        label: 'Payment OUT',        icon: ArrowUpFromLine  },
      { to: '/accountant/rto-payments',        label: 'RTO Payments',       icon: Receipt          },
      { to: '/accountant/insurance-payments',  label: 'Insurance Payments', icon: ShieldCheck      },
      { to: '/accountant/expenses',            label: 'Expenses',           icon: Wallet           },
      { to: '/accountant/advances',            label: 'Advances',           icon: Landmark         },
      { to: '/accountant/commission/in',       label: 'Commission IN',      icon: BadgePercent     },
      { to: '/accountant/commission/out',      label: 'Commission OUT',     icon: BadgePercent     },
    ],
  },
  {
    title: 'Operations', items: [
      { to: '/accountant/modifications',       label: 'Ledger Overrides',   icon: Settings         },
    ],
  },
]

export default function AccountantLayout() {
  const navigate = useNavigate()
  const [userName, setUserName] = useState('Accountant')
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifCount, setNotifCount] = useState(0)
  const [profileOpen, setProfileOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)
  const closeSidebar = useCallback(() => setSidebarOpen(false), [])

  useEffect(() => {
    const role = localStorage.getItem('user_role') || ''
    let name = 'Accountant'
    try {
      const stored = localStorage.getItem('an_current_user') || sessionStorage.getItem('an_current_user')
      if (stored) {
        const u = JSON.parse(stored)
        name = [u.first_name, u.last_name].filter(Boolean).join(' ') || u.name || 'Accountant'
      }
    } catch { /* ignore */ }
    setUserName(name)

    if (!localStorage.getItem('access_token') || role.toLowerCase() !== 'accountant') {
      navigate('/login', { replace: true })
      return
    }

    fetchNotifications()
    const unsubscribe = subscribe(() => {
      setNotifCount(unreadCount())
    })
    return () => unsubscribe()
  }, [navigate])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('an_current_user')
    sessionStorage.removeItem('an_current_user')
    localStorage.removeItem('user_role')
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay${sidebarOpen ? ' open' : ''}`}
        onClick={closeSidebar}
      />

      <aside className={`app-sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="sb-logo" style={{ position: 'relative' }}>
          <div className="sb-logo-mark"><img src={logoDark} alt="AutoNidhi" className="sidebar-logo-image" /></div>
          <button className="sidebar-close-btn" onClick={closeSidebar} aria-label="Close menu">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
        </div>

        {accountantNav.map((group) => (
          <div key={group.title}>
            <div className="sb-section">{group.title}</div>
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/accountant/dashboard'}
                className={({ isActive }) => (isActive ? 'active-link' : '')}
                onClick={closeSidebar}
              >
                <item.icon size={16} /> {item.label}
              </NavLink>
            ))}
          </div>
        ))}

        <div className="sb-foot">
          Signed in as <strong style={{ color: '#fff' }}>{userName}</strong><br />
          <span>Accountant</span>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <button
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <h1>Accountant Portal</h1>
          <div className="app-user">
            <div style={{ position: 'relative' }}>
              <button
                id="notif-bell-btn"
                className="btn btn-ghost"
                style={{ padding: 8, position: 'relative', display: 'flex', alignItems: 'center' }}
                onClick={() => setNotifOpen(p => !p)}
              >
                <BellRing size={18} color="#64748b" />
                {notifCount > 0 && (
                  <span style={{
                    position: 'absolute', top: 4, right: 6,
                    background: '#ef4444', color: '#fff', fontSize: '0.65rem',
                    fontWeight: 700, padding: '2px 5px', borderRadius: 10,
                    lineHeight: 1, minWidth: 16, textAlign: 'center',
                  }}>
                    {notifCount > 99 ? '99+' : notifCount}
                  </span>
                )}
              </button>
              {notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)} />}
            </div>

            <div ref={profileRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: profileOpen ? '#eff6ff' : 'transparent',
                  border: profileOpen ? '1px solid #bfdbfe' : '1px solid transparent',
                  borderRadius: 999, padding: '4px 10px 4px 4px',
                  cursor: 'pointer',
                }}
              >
                <div className="app-avatar">{userName.slice(0, 1).toUpperCase()}</div>
                <span style={{ fontSize: '.84rem', fontWeight: 600, color: '#0f172a', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {userName}
                </span>
                <ChevronDown size={14} color="#64748b" />
              </button>

              {profileOpen && (
                <div
                  style={{
                    position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                    width: 210, background: '#fff', border: '1px solid #e2e8f0',
                    borderRadius: 12, boxShadow: '0 10px 30px rgba(15, 23, 42, 0.12)',
                    padding: 6, zIndex: 500,
                  }}
                >
                  <div style={{ padding: '8px 10px', borderBottom: '1px solid #f1f5f9', marginBottom: 4 }}>
                    <div style={{ fontSize: '.84rem', fontWeight: 700, color: '#0f172a' }}>{userName}</div>
                    <div style={{ fontSize: '.72rem', color: '#64748b' }}>Accountant</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setProfileOpen(false); navigate('/accountant/profile') }}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                      padding: '8px 10px', border: 'none', background: 'transparent',
                      borderRadius: 8, fontSize: '.83rem', color: '#334155', cursor: 'pointer', textAlign: 'left',
                    }}
                  >
                    <User size={14} /> My Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => { setProfileOpen(false); navigate('/accountant/settings') }}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                      padding: '8px 10px', border: 'none', background: 'transparent',
                      borderRadius: 8, fontSize: '.83rem', color: '#334155', cursor: 'pointer', textAlign: 'left',
                    }}
                  >
                    <Settings size={14} /> Account Settings
                  </button>
                  <div style={{ borderTop: '1px solid #f1f5f9', margin: '4px 0' }} />
                  <button
                    type="button"
                    onClick={handleLogout}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                      padding: '8px 10px', border: 'none', background: 'transparent',
                      borderRadius: 8, fontSize: '.83rem', color: '#dc2626', cursor: 'pointer', textAlign: 'left',
                    }}
                  >
                    <LogOut size={14} /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
