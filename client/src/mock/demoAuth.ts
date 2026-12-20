export type DemoRole = 'admin' | 'data_entry' | 'accountant' | 'customer'

export interface DemoUser {
  id: string
  email: string
  role: DemoRole
  first_name: string
  last_name: string
  phone_number: string
  phone: string
  is_active: boolean
  last_login: string
  created_at: string
  designation: string
  dashboardPath: string
  description: string
  accent: string
  badge: string
}

export const DEMO_USERS: Record<DemoRole, DemoUser> = {
  admin: {
    id: 'u-admin-1',
    email: 'admin@autonidhi.demo',
    role: 'admin',
    first_name: 'Vikram',
    last_name: 'Deshmukh',
    phone_number: '9820001001',
    phone: '9820001001',
    is_active: true,
    last_login: new Date().toISOString(),
    created_at: '2024-01-10T09:00:00Z',
    designation: 'Administrator',
    dashboardPath: '/dashboard',
    description: 'Full access to dashboards, analytics, masters, users & review desk',
    accent: '#4f46e5',
    badge: 'ADMIN',
  },
  data_entry: {
    id: 'u-staff-1',
    email: 'staff@autonidhi.demo',
    role: 'data_entry',
    first_name: 'Aditya',
    last_name: 'Rao',
    phone_number: '9820001002',
    phone: '9820001002',
    is_active: true,
    last_login: new Date().toISOString(),
    created_at: '2024-03-15T10:30:00Z',
    designation: 'Data Entry Staff',
    dashboardPath: '/staff/dashboard',
    description: 'Manage customers, vehicle files, commissions & service requests',
    accent: '#0891b2',
    badge: 'STAFF',
  },
  accountant: {
    id: 'u-acc-1',
    email: 'accountant@autonidhi.demo',
    role: 'accountant',
    first_name: 'Meera',
    last_name: 'Kulkarni',
    phone_number: '9820001003',
    phone: '9820001003',
    is_active: true,
    last_login: new Date().toISOString(),
    created_at: '2024-02-01T11:00:00Z',
    designation: 'Senior Accountant',
    dashboardPath: '/accountant/dashboard',
    description: 'Track payments, commissions, RTO, insurance, expenses & advances',
    accent: '#059669',
    badge: 'ACCOUNTANT',
  },
  customer: {
    id: 'c-001',
    email: 'customer@autonidhi.demo',
    role: 'customer',
    first_name: 'Rakesh',
    last_name: 'Sharma',
    phone_number: '9876543210',
    phone: '9876543210',
    is_active: true,
    last_login: new Date().toISOString(),
    created_at: '2025-03-12T10:00:00Z',
    designation: 'Customer Portal',
    dashboardPath: '/portal',
    description: 'View loan files, upload KYC docs, track RTO & insurance status',
    accent: '#d97706',
    badge: 'CUSTOMER',
  },
}

export const DEMO_ROLE_ORDER: DemoRole[] = ['admin', 'data_entry', 'accountant', 'customer']

export function persistDemoSession(user: Partial<DemoUser> & { email: string; role: DemoRole }, remember = true) {
  const payload = JSON.stringify({
    id: user.id || `u-${user.role}`,
    email: user.email,
    role: user.role,
    first_name: user.first_name || '',
    last_name: user.last_name || '',
    phone: user.phone || user.phone_number || '',
    phone_number: user.phone_number || user.phone || '',
    is_active: user.is_active ?? true,
    last_login: new Date().toISOString(),
    created_at: user.created_at || new Date().toISOString(),
  })

  if (remember) {
    localStorage.setItem('an_current_user', payload)
    sessionStorage.removeItem('an_current_user')
  } else {
    sessionStorage.setItem('an_current_user', payload)
    localStorage.removeItem('an_current_user')
  }

  localStorage.setItem('user_role', user.role)
  localStorage.setItem('access_token', `demo-jwt-${user.role}-${Date.now()}`)
  localStorage.setItem('refresh_token', `demo-refresh-${user.role}-${Date.now()}`)
}

export function loginAsDemoRole(role: DemoRole, remember = true): DemoUser {
  const user = { ...DEMO_USERS[role], last_login: new Date().toISOString() }
  persistDemoSession(user, remember)
  return user
}

export function mockLoginWithCredentials(email: string, _password?: string): {
  access_token: string
  refresh_token: string
  token_type: string
  user: DemoUser
} {
  void _password
  const normalized = email.trim().toLowerCase()
  let role: DemoRole = 'admin'

  if (normalized.includes('customer') || normalized.includes('rakesh') || normalized.includes('client')) {
    role = 'customer'
  } else if (normalized.includes('accountant') || normalized.includes('meera') || normalized.includes('finance')) {
    role = 'accountant'
  } else if (normalized.includes('staff') || normalized.includes('entry') || normalized.includes('aditya')) {
    role = 'data_entry'
  } else if (normalized.includes('admin') || normalized.includes('vikram')) {
    role = 'admin'
  }

  const matched = Object.values(DEMO_USERS).find((u) => u.email.toLowerCase() === normalized)
  const user: DemoUser = matched
    ? { ...matched, last_login: new Date().toISOString() }
    : {
        ...DEMO_USERS[role],
        email: email.trim() || DEMO_USERS[role].email,
        last_login: new Date().toISOString(),
      }

  return {
    access_token: `demo-jwt-${user.role}-${Date.now()}`,
    refresh_token: `demo-refresh-${user.role}-${Date.now()}`,
    token_type: 'bearer',
    user,
  }
}

export function getCurrentDemoUser(): DemoUser {
  try {
    const raw = localStorage.getItem('an_current_user') || sessionStorage.getItem('an_current_user')
    if (raw) {
      const parsed = JSON.parse(raw)
      const role = (parsed.role as DemoRole) || 'admin'
      return {
        ...DEMO_USERS[role] || DEMO_USERS.admin,
        ...parsed,
      }
    }
  } catch {
    // ignore parse errors
  }
  const role = (localStorage.getItem('user_role') as DemoRole) || 'admin'
  return DEMO_USERS[role] || DEMO_USERS.admin
}

export function clearDemoSession() {
  localStorage.removeItem('an_current_user')
  sessionStorage.removeItem('an_current_user')
  localStorage.removeItem('user_role')
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
}
