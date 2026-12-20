/* eslint-disable @typescript-eslint/no-explicit-any */
import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import {
  buildAnalyticsSummary,
  buildDashboardStats,
  loadDb,
  saveDb,
  uid,
  type DemoDatabase,
} from './demoDb'
import { getCurrentDemoUser, mockLoginWithCredentials } from './demoAuth'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function parseBody(data: any): any {
  if (!data) return {}
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch {
      return {}
    }
  }
  return data
}

function normalizePath(rawUrl?: string): { path: string; query: URLSearchParams } {
  const input = rawUrl || '/'
  // Strip protocol + host if full URL
  const withoutOrigin = input.replace(/^https?:\/\/[^/]+/, '')
  const [pathnameRaw, searchRaw] = withoutOrigin.split('?')
  let path = pathnameRaw || '/'
  // Strip /api/v1 or /api prefix
  path = path.replace(/^\/api\/v1/, '').replace(/^\/api/, '')
  // Ensure leading slash and strip trailing slash (unless root)
  if (!path.startsWith('/')) path = '/' + path
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1)
  return { path, query: new URLSearchParams(searchRaw || '') }
}

function makeResponse<T>(config: InternalAxiosRequestConfig, data: T, status = 200): AxiosResponse<T> {
  return {
    data,
    status,
    statusText: status >= 200 && status < 300 ? 'OK' : 'Error',
    headers: {},
    config,
  }
}

function matchSearch(item: any, search: string, fields: string[]): boolean {
  if (!search) return true
  const q = search.toLowerCase()
  return fields.some((f) => String(item?.[f] ?? '').toLowerCase().includes(q))
}

function paginate(list: any[], params: Record<string, any>) {
  const page = Math.max(1, Number(params.page || 1))
  const limit = Math.max(1, Number(params.limit || 50))
  const start = (page - 1) * limit
  return {
    data: list.slice(start, start + limit),
    total: list.length,
    page,
    limit,
    total_pages: Math.max(1, Math.ceil(list.length / limit)),
  }
}

export const mockAdapter: AxiosAdapter = async (config) => {
  // Realistic async latency (120–280ms)
  await sleep(120 + Math.floor(Math.random() * 160))

  const method = (config.method || 'get').toLowerCase()
  const { path, query } = normalizePath(config.url)
  const params = { ...Object.fromEntries(query.entries()), ...(config.params || {}) }
  const body = parseBody(config.data)
  const db = loadDb()

  const search = String(params.search || '').trim()

  // ── Auth ────────────────────────────────────────────────────────────────
  if (path === '/auth/login' && method === 'post') {
    const res = mockLoginWithCredentials(body.email || '', body.password || '')
    return makeResponse(config, res)
  }
  if (path === '/auth/me' && method === 'get') {
    return makeResponse(config, getCurrentDemoUser())
  }

  // ── Dashboard & Analytics ───────────────────────────────────────────────
  if (path === '/dashboard/stats' && method === 'get') {
    return makeResponse(config, buildDashboardStats(db))
  }
  if (path === '/analytics/summary' && method === 'get') {
    return makeResponse(config, buildAnalyticsSummary(db))
  }

  // ── Customers ───────────────────────────────────────────────────────────
  if (path === '/customers') {
    if (method === 'get') {
      let list = [...db.customers]
      if (params.customer_type && params.customer_type !== 'all') {
        list = list.filter((c) => c.customer_type === params.customer_type)
      }
      if (search) {
        list = list.filter((c) => matchSearch(c, search, ['full_name', 'name', 'mobile_1', 'mobile', 'email', 'city']))
      }
      return makeResponse(config, list)
    }
    if (method === 'post') {
      const name = body.full_name || body.name || 'New Customer'
      const mobile = body.mobile_1 || body.mobile || ''
      const created = {
        ...body,
        id: uid('c'),
        full_name: name,
        name,
        mobile_1: mobile,
        mobile,
        customer_type: body.customer_type || 'individual',
        status: 'active',
        is_active: true,
        active_files_count: 0,
        files: 0,
        assigned_staff_name: body.assigned_staff_name || 'Aditya Rao',
        created_at: new Date().toISOString(),
        created: new Date().toISOString().slice(0, 10),
      }
      db.customers.unshift(created)
      db.activity.unshift({
        id: uid('act'),
        user: getCurrentDemoUser().first_name,
        action: `created customer ${name}`,
        record_id: created.id,
        created_at: new Date().toISOString(),
      })
      saveDb(db)
      return makeResponse(config, created, 201)
    }
  }

  const custAssignedMatch = path.match(/^\/customers\/([^/]+)\/assigned-staff$/)
  if (custAssignedMatch && method === 'get') {
    const cust = db.customers.find((c) => c.id === custAssignedMatch[1])
    const staff = db.users.find((u) => u.id === cust?.assigned_staff_id) || db.users.find((u) => u.role === 'data_entry')
    return makeResponse(config, {
      staff_id: staff?.id || null,
      staff_name: staff ? `${staff.first_name} ${staff.last_name}`.trim() : null,
      email: staff?.email || null,
      phone: staff?.phone_number || null,
    })
  }

  const custAssignMatch = path.match(/^\/customers\/([^/]+)\/assign-staff$/)
  if (custAssignMatch && method === 'post') {
    const cust = db.customers.find((c) => c.id === custAssignMatch[1])
    const staff = db.users.find((u) => u.id === body.staff_id)
    if (cust && staff) {
      cust.assigned_staff_id = staff.id
      cust.assigned_staff_name = `${staff.first_name} ${staff.last_name}`.trim()
      saveDb(db)
    }
    return makeResponse(config, { message: 'Staff assigned successfully', staff_id: body.staff_id })
  }

  const custDeactivateMatch = path.match(/^\/customers\/([^/]+)\/deactivate$/)
  if (custDeactivateMatch && method === 'patch') {
    const cust = db.customers.find((c) => c.id === custDeactivateMatch[1])
    if (cust) {
      cust.is_active = false
      cust.status = 'inactive'
      saveDb(db)
    }
    return makeResponse(config, { message: 'Customer deactivated', id: custDeactivateMatch[1] })
  }

  const custProfileMatch = path.match(/^\/customers\/([^/]+)\/profile$/)
  if (custProfileMatch && method === 'get') {
    const cust = db.customers.find((c) => c.id === custProfileMatch[1]) || db.customers[0]
    const custFiles = db.files.filter((f) => f.customer_id === cust?.id)
    const filesByStatus = custFiles.reduce((acc: Record<string, number>, f) => {
      const key = String(f.status || 'draft').toLowerCase()
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {})
    const pIn = db.payments_in.filter((p) => p.customer_name === cust?.full_name)
    const pOut = db.payments_out.filter((p) => custFiles.some((f) => f.file_number === p.file_number))
    const ins = db.insurance_payments.filter((i) => !i.is_deleted && i.customer_name === cust?.full_name)
    const rto = db.rto_payments.filter((r) => r.customer_name === cust?.full_name)
    const loans = db.loans.filter((l) => l.customer_name === cust?.full_name)
    return makeResponse(config, {
      ...cust,
      state: cust?.state || 'Maharashtra',
      pincode: cust?.pincode || '411045',
      date_of_birth: cust?.date_of_birth || '1991-06-15',
      added_by: cust?.assigned_staff_name || 'Vikram Deshmukh',
      last_login: new Date().toISOString(),
      files_total: custFiles.length,
      files_by_status: filesByStatus,
      payment_in_count: pIn.length,
      payment_in_total: pIn.reduce((s, p) => s + Number(p.paid_amount ?? p.payment_amount ?? 0), 0),
      payment_out_count: pOut.length,
      payment_out_total: pOut.reduce((s, p) => s + Number(p.amount ?? 0), 0),
      insurance_count: ins.length,
      insurance_total: ins.reduce((s, i) => s + Number(i.amount ?? 0), 0),
      rto_count: rto.length,
      rto_total: rto.reduce((s, r) => s + Number(r.amount ?? 0), 0),
      loans_count: loans.length,
      loans_total: loans.reduce((s, l) => s + Number(l.loan_amount ?? 0), 0),
      recent_files: custFiles.map((f) => ({
        id: f.id,
        file_number: f.file_number,
        file_type: f.file_type,
        status: f.status,
        created_at: f.created_at,
      })),
      customer: cust,
      files: custFiles,
      documents: db.customer_documents,
    })
  }

  const custDocsStatusMatch = path.match(/^\/customers\/([^/]+)\/documents\/([^/]+)\/status$/)
  if (custDocsStatusMatch && method === 'patch') {
    const doc = db.customer_documents.find((d) => d.id === custDocsStatusMatch[2])
    if (doc) {
      doc.status = body.status
      doc.rejection_reason = body.rejection_reason || null
      saveDb(db)
    }
    return makeResponse(config, doc || { id: custDocsStatusMatch[2], status: body.status })
  }

  const custDocsMatch = path.match(/^\/customers\/([^/]+)\/documents$/)
  if (custDocsMatch && method === 'get') {
    return makeResponse(config, db.customer_documents)
  }

  const custIdMatch = path.match(/^\/customers\/([^/]+)$/)
  if (custIdMatch) {
    const id = custIdMatch[1]
    if (method === 'get') {
      const cust = db.customers.find((c) => c.id === id) || db.customers[0]
      return makeResponse(config, cust)
    }
    if (method === 'put' || method === 'patch') {
      const idx = db.customers.findIndex((c) => c.id === id)
      if (idx !== -1) {
        const name = body.full_name || body.name || db.customers[idx].full_name
        db.customers[idx] = {
          ...db.customers[idx],
          ...body,
          full_name: name,
          name,
          mobile_1: body.mobile_1 || body.mobile || db.customers[idx].mobile_1,
          mobile: body.mobile || body.mobile_1 || db.customers[idx].mobile,
        }
        saveDb(db)
        return makeResponse(config, db.customers[idx])
      }
      return makeResponse(config, { ...body, id })
    }
  }

  // ── Files ───────────────────────────────────────────────────────────────
  if (path === '/files') {
    if (method === 'get') {
      let list = [...db.files]
      if (params.status && params.status !== 'all') {
        list = list.filter((f) => String(f.status).toLowerCase() === String(params.status).toLowerCase())
      }
      if (params.file_type && params.file_type !== 'all') {
        list = list.filter((f) => String(f.file_type).toLowerCase() === String(params.file_type).toLowerCase())
      }
      if (search) {
        list = list.filter((f) => matchSearch(f, search, ['file_number', 'customer_name', 'customer', 'finance_bank', 'vehicle_name']))
      }
      return makeResponse(config, paginate(list, params))
    }
    if (method === 'post') {
      const cust = db.customers.find((c) => c.id === body.customer_id)
      const bank = db.finance_banks.find((b) => b.id === body.finance_bank_id)
      const nextNum = 1001 + db.files.length + Math.floor(Math.random() * 5)
      const created = {
        ...body,
        id: uid('f'),
        file_number: body.file_number || `F${nextNum}`,
        customer_name: body.customer_name || cust?.full_name || 'Rakesh Sharma',
        customer: body.customer_name || cust?.full_name || 'Rakesh Sharma',
        finance_bank: body.finance_bank || bank?.bank_name || 'HDFC Bank',
        bank: body.finance_bank || bank?.bank_name || 'HDFC Bank',
        file_type: body.file_type || 'new_vehicle',
        type: (body.file_type || 'new_vehicle').includes('used') ? 'USED' : (body.file_type || '').includes('renewal') ? 'RENEWAL' : 'NEW',
        status: body.status || 'draft',
        assigned_to: body.assigned_to || 'Aditya Rao',
        assigned: body.assigned_to || 'Aditya Rao',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      db.files.unshift(created)
      db.activity.unshift({
        id: uid('act'),
        user: getCurrentDemoUser().first_name,
        action: `created file ${created.file_number}`,
        record_id: created.file_number,
        created_at: new Date().toISOString(),
      })
      saveDb(db)
      return makeResponse(config, created, 201)
    }
  }

  const fileDetailMatch = path.match(/^\/files\/([^/]+)\/detail$/)
  if (fileDetailMatch && method === 'get') {
    const file = db.files.find((f) => f.id === fileDetailMatch[1] || f.file_number === fileDetailMatch[1]) || db.files[0]
    return makeResponse(config, {
      ...file,
      documents: db.customer_documents.slice(0, 5),
      payments_in: db.payments_in.filter((p) => p.file_number === file?.file_number),
      payments_out: db.payments_out.filter((p) => p.file_number === file?.file_number),
    })
  }

  const fileIdMatch = path.match(/^\/files\/([^/]+)$/)
  if (fileIdMatch) {
    const id = fileIdMatch[1]
    if (method === 'get') {
      const file = db.files.find((f) => f.id === id || f.file_number === id) || db.files[0]
      return makeResponse(config, file)
    }
    if (method === 'put' || method === 'patch') {
      const idx = db.files.findIndex((f) => f.id === id || f.file_number === id)
      if (idx !== -1) {
        db.files[idx] = { ...db.files[idx], ...body, updated_at: new Date().toISOString() }
        saveDb(db)
        return makeResponse(config, db.files[idx])
      }
      return makeResponse(config, { ...body, id })
    }
    if (method === 'delete') {
      db.files = db.files.filter((f) => f.id !== id && f.file_number !== id)
      saveDb(db)
      return makeResponse(config, { message: 'File deleted', id })
    }
  }

  // ── Payments IN ─────────────────────────────────────────────────────────
  if (path === '/payments/in') {
    if (method === 'get') {
      let list = [...db.payments_in]
      if (params.payment_mode && params.payment_mode !== 'all') {
        list = list.filter((p) => String(p.payment_mode).toLowerCase() === String(params.payment_mode).toLowerCase())
      }
      if (search) list = list.filter((p) => matchSearch(p, search, ['file_number', 'customer_name', 'customer', 'utr_no', 'remarks']))
      return makeResponse(config, paginate(list, params))
    }
    if (method === 'post') {
      const amount = Number(body.payment_amount ?? body.amount ?? 0)
      const paid = Number(body.paid_amount ?? amount)
      const created = {
        ...body,
        id: uid('pi'),
        payment_amount: amount,
        paid_amount: paid,
        remaining_amount: Math.max(0, amount - paid),
        status: paid >= amount ? 'paid' : paid > 0 ? 'partial' : 'pending',
        created_at: new Date().toISOString(),
      }
      db.payments_in.unshift(created)
      saveDb(db)
      return makeResponse(config, created, 201)
    }
  }
  const piStatusMatch = path.match(/^\/payments\/in\/([^/]+)\/status$/)
  if (piStatusMatch && method === 'patch') {
    const item = db.payments_in.find((p) => p.id === piStatusMatch[1])
    if (item) {
      item.status = item.status === 'paid' ? 'pending' : 'paid'
      saveDb(db)
    }
    return makeResponse(config, item || { id: piStatusMatch[1] })
  }
  const piIdMatch = path.match(/^\/payments\/in\/([^/]+)$/)
  if (piIdMatch) {
    const id = piIdMatch[1]
    if (method === 'put' || method === 'patch') {
      const idx = db.payments_in.findIndex((p) => p.id === id)
      if (idx !== -1) {
        db.payments_in[idx] = { ...db.payments_in[idx], ...body }
        saveDb(db)
        return makeResponse(config, db.payments_in[idx])
      }
    }
    if (method === 'delete') {
      db.payments_in = db.payments_in.filter((p) => p.id !== id)
      saveDb(db)
      return makeResponse(config, { message: 'Payment deleted', id })
    }
  }

  // ── Payments OUT ────────────────────────────────────────────────────────
  if (path === '/payments/out') {
    if (method === 'get') {
      let list = [...db.payments_out]
      if (params.payment_mode && params.payment_mode !== 'all') {
        list = list.filter((p) => String(p.payment_mode).toLowerCase() === String(params.payment_mode).toLowerCase())
      }
      if (search) list = list.filter((p) => matchSearch(p, search, ['file_number', 'payee_name', 'utr_no', 'remarks']))
      return makeResponse(config, paginate(list, params))
    }
    if (method === 'post') {
      const created = { ...body, id: uid('po'), status: body.status || 'paid', created_at: new Date().toISOString() }
      db.payments_out.unshift(created)
      saveDb(db)
      return makeResponse(config, created, 201)
    }
  }
  const poStatusMatch = path.match(/^\/payments\/out\/([^/]+)\/status$/)
  if (poStatusMatch && method === 'patch') {
    const item = db.payments_out.find((p) => p.id === poStatusMatch[1])
    if (item) {
      item.status = item.status === 'paid' ? 'pending' : 'paid'
      saveDb(db)
    }
    return makeResponse(config, item || { id: poStatusMatch[1] })
  }
  const poIdMatch = path.match(/^\/payments\/out\/([^/]+)$/)
  if (poIdMatch) {
    const id = poIdMatch[1]
    if (method === 'put' || method === 'patch') {
      const idx = db.payments_out.findIndex((p) => p.id === id)
      if (idx !== -1) {
        db.payments_out[idx] = { ...db.payments_out[idx], ...body }
        saveDb(db)
        return makeResponse(config, db.payments_out[idx])
      }
    }
    if (method === 'delete') {
      db.payments_out = db.payments_out.filter((p) => p.id !== id)
      saveDb(db)
      return makeResponse(config, { message: 'Payment deleted', id })
    }
  }

  // ── Commissions IN & OUT ────────────────────────────────────────────────
  if (path === '/commissions/in') {
    if (method === 'get') {
      let list = [...db.commissions_in]
      if (params.source_type && params.source_type !== 'all') {
        list = list.filter((c) => String(c.source_type).toLowerCase() === String(params.source_type).toLowerCase())
      }
      if (params.mode && params.mode !== 'all') {
        list = list.filter((c) => String(c.mode).toLowerCase() === String(params.mode).toLowerCase())
      }
      if (search) list = list.filter((c) => matchSearch(c, search, ['file_number', 'source_name', 'utr_no', 'remarks']))
      return makeResponse(config, paginate(list, params))
    }
    if (method === 'post') {
      const created = { ...body, id: uid('ci'), created_at: new Date().toISOString() }
      db.commissions_in.unshift(created)
      saveDb(db)
      return makeResponse(config, created, 201)
    }
  }
  const ciIdMatch = path.match(/^\/commissions\/in\/([^/]+)$/)
  if (ciIdMatch) {
    const id = ciIdMatch[1]
    if (method === 'put' || method === 'patch') {
      const idx = db.commissions_in.findIndex((c) => c.id === id)
      if (idx !== -1) { db.commissions_in[idx] = { ...db.commissions_in[idx], ...body }; saveDb(db); return makeResponse(config, db.commissions_in[idx]) }
    }
    if (method === 'delete') {
      db.commissions_in = db.commissions_in.filter((c) => c.id !== id); saveDb(db)
      return makeResponse(config, { message: 'Deleted', id })
    }
  }

  if (path === '/commissions/out') {
    if (method === 'get') {
      let list = [...db.commissions_out]
      if (params.payee_type && params.payee_type !== 'all') {
        list = list.filter((c) => String(c.payee_type).toLowerCase() === String(params.payee_type).toLowerCase())
      }
      if (params.mode && params.mode !== 'all') {
        list = list.filter((c) => String(c.mode).toLowerCase() === String(params.mode).toLowerCase())
      }
      if (search) list = list.filter((c) => matchSearch(c, search, ['file_number', 'payee_name', 'utr_no', 'remarks']))
      return makeResponse(config, paginate(list, params))
    }
    if (method === 'post') {
      const created = { ...body, id: uid('co'), created_at: new Date().toISOString() }
      db.commissions_out.unshift(created)
      saveDb(db)
      return makeResponse(config, created, 201)
    }
  }
  const coIdMatch = path.match(/^\/commissions\/out\/([^/]+)$/)
  if (coIdMatch) {
    const id = coIdMatch[1]
    if (method === 'put' || method === 'patch') {
      const idx = db.commissions_out.findIndex((c) => c.id === id)
      if (idx !== -1) { db.commissions_out[idx] = { ...db.commissions_out[idx], ...body }; saveDb(db); return makeResponse(config, db.commissions_out[idx]) }
    }
    if (method === 'delete') {
      db.commissions_out = db.commissions_out.filter((c) => c.id !== id); saveDb(db)
      return makeResponse(config, { message: 'Deleted', id })
    }
  }

  // ── Loans ───────────────────────────────────────────────────────────────
  if (path === '/loans/stats' && method === 'get') {
    return makeResponse(config, {
      total_loans: db.loans.length,
      running_loans: db.loans.filter((l) => !['completed', 'cancelled'].includes(l.status)).length,
      total_amount: db.loans.reduce((a, l) => a + Number(l.loan_amount || 0), 0),
      disbursed_amount: db.loans.reduce((a, l) => a + Number(l.disbursed_amount || 0), 0),
      sanctioned_count: db.loans.filter((l) => l.status === 'sanctioned').length,
      completed_count: db.loans.filter((l) => l.status === 'completed').length,
    })
  }
  if (path === '/loans' && method === 'get') {
    let list = [...db.loans]
    if (params.status && params.status !== 'all') list = list.filter((l) => l.status === params.status)
    if (search) list = list.filter((l) => matchSearch(l, search, ['file_number', 'customer_name', 'bank_name', 'vehicle_name']))
    return makeResponse(config, { data: list, total: list.length })
  }
  const loanMatch = path.match(/^\/loans\/([^/]+)$/)
  if (loanMatch) {
    const fileNo = decodeURIComponent(loanMatch[1])
    if (method === 'patch' || method === 'put') {
      const idx = db.loans.findIndex((l) => l.file_number === fileNo)
      if (idx !== -1) { db.loans[idx] = { ...db.loans[idx], ...body }; saveDb(db); return makeResponse(config, db.loans[idx]) }
    }
    if (method === 'delete') {
      db.loans = db.loans.filter((l) => l.file_number !== fileNo); saveDb(db)
      return makeResponse(config, { message: 'Loan removed', file_number: fileNo })
    }
  }

  // ── RTO Payments ────────────────────────────────────────────────────────
  if (path === '/rto-payments') {
    if (method === 'get') {
      let list = [...db.rto_payments]
      if (search) list = list.filter((r) => matchSearch(r, search, ['file_number', 'customer_name', 'payee_name', 'utr_no', 'remarks']))
      return makeResponse(config, paginate(list, params))
    }
    if (method === 'post') {
      const created = { ...body, id: uid('rto'), created_at: new Date().toISOString() }
      db.rto_payments.unshift(created); saveDb(db)
      return makeResponse(config, created, 201)
    }
  }
  const rtoIdMatch = path.match(/^\/rto-payments\/([^/]+)$/)
  if (rtoIdMatch) {
    const id = rtoIdMatch[1]
    if (method === 'patch' || method === 'put') {
      const idx = db.rto_payments.findIndex((r) => r.id === id)
      if (idx !== -1) { db.rto_payments[idx] = { ...db.rto_payments[idx], ...body }; saveDb(db); return makeResponse(config, db.rto_payments[idx]) }
    }
    if (method === 'delete') {
      db.rto_payments = db.rto_payments.filter((r) => r.id !== id); saveDb(db)
      return makeResponse(config, { message: 'Deleted', id })
    }
  }

  // ── Insurance Payments ──────────────────────────────────────────────────
  if (path === '/insurance-payments') {
    if (method === 'get') return makeResponse(config, db.insurance_payments.filter((i) => !i.is_deleted))
    if (method === 'post') {
      const created = { ...body, id: uid('ip'), is_deleted: false, created_at: new Date().toISOString() }
      db.insurance_payments.unshift(created); saveDb(db)
      return makeResponse(config, created, 201)
    }
  }
  const ipDelMatch = path.match(/^\/insurance-payments\/([^/]+)\/delete$/)
  if (ipDelMatch && method === 'patch') {
    const item = db.insurance_payments.find((i) => i.id === ipDelMatch[1])
    if (item) { item.is_deleted = true; saveDb(db) }
    return makeResponse(config, { message: 'Deleted', id: ipDelMatch[1] })
  }
  const ipIdMatch = path.match(/^\/insurance-payments\/([^/]+)$/)
  if (ipIdMatch) {
    const id = ipIdMatch[1]
    if (method === 'put' || method === 'patch') {
      const idx = db.insurance_payments.findIndex((i) => i.id === id)
      if (idx !== -1) { db.insurance_payments[idx] = { ...db.insurance_payments[idx], ...body }; saveDb(db); return makeResponse(config, db.insurance_payments[idx]) }
    }
  }

  // ── Expenses ────────────────────────────────────────────────────────────
  if (path === '/expenses') {
    if (method === 'get') return makeResponse(config, db.expenses)
    if (method === 'post') {
      const cat = db.expense_categories.find((c) => c.id === body.expense_category_id)
      const created = {
        id: uid('e'),
        amount: Number(body.amount || 0),
        expense_date: body.expense_date || new Date().toISOString().slice(0, 10),
        remarks: body.remarks || null,
        created_at: new Date().toISOString(),
        expense_category_id: body.expense_category_id || '',
        expense_category_name: cat?.name || body.expense_category_name || 'Miscellaneous',
        file_number: body.file_id || '—',
        created_by_name: getCurrentDemoUser().first_name || 'Demo User',
      }
      db.expenses.unshift(created); saveDb(db)
      return makeResponse(config, { message: 'Expense created', id: created.id }, 201)
    }
  }
  const expIdMatch = path.match(/^\/expenses\/([^/]+)$/)
  if (expIdMatch) {
    const id = expIdMatch[1]
    if (method === 'patch' || method === 'put') {
      const idx = db.expenses.findIndex((e) => e.id === id)
      if (idx !== -1) {
        const cat = body.expense_category_id ? db.expense_categories.find((c) => c.id === body.expense_category_id) : null
        db.expenses[idx] = {
          ...db.expenses[idx],
          ...body,
          ...(cat ? { expense_category_name: cat.name } : {}),
        }
        saveDb(db)
      }
      return makeResponse(config, { message: 'Expense updated', id })
    }
    if (method === 'delete') {
      db.expenses = db.expenses.filter((e) => e.id !== id); saveDb(db)
      return makeResponse(config, { message: 'Expense deleted', id })
    }
  }

  // ── Advances ────────────────────────────────────────────────────────────
  if (path === '/advances/predict-risk' && method === 'post') {
    const amt = Number(body.amount || 0)
    const score = Math.min(95, Math.max(12, Math.round(amt / 2000 + (body.mode === 'cash' ? 22 : 5))))
    const risk_category = score >= 70 ? 'High' : score >= 40 ? 'Medium' : 'Low'
    const reasons = [
      amt > 50000 ? 'Above-average advance amount compared to peer median.' : 'Advance amount is within normal operating limits.',
      body.mode === 'cash' ? 'Cash disbursement carries higher reconciliation risk than NEFT/RTGS.' : 'Traceable digital payment mode lowers settlement risk.',
      'Simulated ML risk score generated client-side for demo.',
    ]
    return makeResponse(config, { risk_score: score, risk_category, reasons })
  }
  if (path === '/advances') {
    if (method === 'get') {
      let list = [...db.advances]
      if (search) list = list.filter((a) => matchSearch(a, search, ['party_name', 'purpose', 'remarks']))
      return makeResponse(config, list)
    }
    if (method === 'post') {
      const party = body.dealer_id
        ? db.dealers.find((d) => d.id === body.dealer_id)?.showroom_name
        : db.brokers.find((b) => b.id === body.broker_id)?.broker_name
      const created = {
        ...body,
        id: uid('a'),
        party_type: body.dealer_id ? 'dealer' : 'broker',
        party_name: party || body.party_name || 'Partner',
        recovery_status: 'pending',
        amount_recovered: 0,
      }
      db.advances.unshift(created); saveDb(db)
      return makeResponse(config, created, 201)
    }
  }
  const advIdMatch = path.match(/^\/advances\/([^/]+)$/)
  if (advIdMatch) {
    const id = advIdMatch[1]
    if (method === 'patch' || method === 'put') {
      const idx = db.advances.findIndex((a) => a.id === id)
      if (idx !== -1) {
        const rec = Number(body.amount_recovered ?? db.advances[idx].amount_recovered)
        const total = Number(db.advances[idx].amount)
        db.advances[idx] = {
          ...db.advances[idx],
          ...body,
          amount_recovered: rec,
          recovery_status: rec >= total ? 'fully_recovered' : rec > 0 ? 'partial' : 'pending',
        }
        saveDb(db)
        return makeResponse(config, db.advances[idx])
      }
    }
    if (method === 'delete') {
      db.advances = db.advances.filter((a) => a.id !== id); saveDb(db)
      return makeResponse(config, { message: 'Deleted', id })
    }
  }

  // ── Generic Master CRUD Helper ──────────────────────────────────────────
  const masterRoutes: Array<{ prefix: string; key: keyof DemoDatabase; searchFields: string[] }> = [
    { prefix: '/brokers', key: 'brokers', searchFields: ['broker_name', 'area', 'district', 'phone'] },
    { prefix: '/dealers', key: 'dealers', searchFields: ['name', 'showroom_name', 'city', 'phone', 'email'] },
    { prefix: '/finance-banks', key: 'finance_banks', searchFields: ['bank_name', 'area', 'contact_no'] },
    { prefix: '/masters/insurance-companies', key: 'insurance_companies', searchFields: ['company_name', 'contact_person', 'mobile_no'] },
    { prefix: '/masters/insurance-types', key: 'insurance_types', searchFields: ['insurance_type_name'] },
    { prefix: '/expense-categories', key: 'expense_categories', searchFields: ['name'] },
    { prefix: '/settings/banks', key: 'bank_accounts', searchFields: ['bank_name', 'account_number', 'ifsc_code'] },
  ]

  const paginatedMasterKeys = new Set<keyof DemoDatabase>(['finance_banks', 'bank_accounts'])

  for (const r of masterRoutes) {
    if (path === `${r.prefix}/all` && method === 'get') {
      return makeResponse(config, { data: db[r.key], total: (db[r.key] as any[]).length })
    }
    if (path === r.prefix) {
      const arr = db[r.key] as any[]
      if (method === 'get') {
        const filtered = search ? arr.filter((item) => matchSearch(item, search, r.searchFields)) : arr
        if (paginatedMasterKeys.has(r.key)) {
          return makeResponse(config, paginate(filtered, params))
        }
        return makeResponse(config, filtered)
      }
      if (method === 'post') {
        const created = { ...body, id: uid(r.key.slice(0, 3)) }
        arr.unshift(created); saveDb(db)
        return makeResponse(config, created, 201)
      }
    }
    const idRe = new RegExp(`^${r.prefix.replace(/\//g, '\\/')}\\/([^/]+)$`)
    const m = path.match(idRe)
    if (m) {
      const arr = db[r.key] as any[]
      const id = m[1]
      if (method === 'put' || method === 'patch') {
        const idx = arr.findIndex((item) => item.id === id)
        if (idx !== -1) { arr[idx] = { ...arr[idx], ...body }; saveDb(db); return makeResponse(config, arr[idx]) }
      }
      if (method === 'delete') {
        ;(db as any)[r.key] = arr.filter((item) => item.id !== id); saveDb(db)
        return makeResponse(config, { message: 'Deleted', id })
      }
    }
  }

  // ── Settings: Company, Roles, Users ─────────────────────────────────────
  if (path === '/settings/company') {
    if (method === 'get') return makeResponse(config, db.company_settings)
    if (method === 'post' || method === 'put') {
      db.company_settings = { ...db.company_settings, ...body }; saveDb(db)
      return makeResponse(config, db.company_settings)
    }
  }
  if (path.startsWith('/settings/company/') && (method === 'put' || method === 'patch')) {
    db.company_settings = { ...db.company_settings, ...body }; saveDb(db)
    return makeResponse(config, db.company_settings)
  }

  if (path === '/settings/roles' && method === 'get') {
    return makeResponse(config, db.roles)
  }

  if (path === '/settings/users') {
    if (method === 'get') {
      let list = [...db.users]
      if (params.status_filter === 'active') list = list.filter((u) => u.is_active)
      if (params.status_filter === 'inactive') list = list.filter((u) => !u.is_active)
      if (search) list = list.filter((u) => matchSearch(u, search, ['first_name', 'last_name', 'email', 'role']))
      return makeResponse(config, paginate(list, params))
    }
    if (method === 'post') {
      const created = {
        ...body,
        id: uid('u'),
        is_active: true,
        role_name: body.role || body.role_name || 'data_entry',
        role: body.role || body.role_name || 'data_entry',
        created_at: new Date().toISOString(),
      }
      db.users.unshift(created); saveDb(db)
      return makeResponse(config, created, 201)
    }
  }
  const userToggleMatch = path.match(/^\/settings\/users\/([^/]+)\/toggle-active$/)
  if (userToggleMatch && method === 'patch') {
    const user = db.users.find((u) => u.id === userToggleMatch[1])
    if (user) { user.is_active = !user.is_active; saveDb(db) }
    return makeResponse(config, user || { id: userToggleMatch[1] })
  }
  const userResetPwMatch = path.match(/^\/settings\/users\/([^/]+)\/reset-password$/)
  if (userResetPwMatch && method === 'patch') {
    return makeResponse(config, { message: 'Password reset successfully (demo mode)' })
  }
  const userIdMatch = path.match(/^\/settings\/users\/([^/]+)$/)
  if (userIdMatch) {
    const id = userIdMatch[1]
    if (method === 'put' || method === 'patch') {
      const idx = db.users.findIndex((u) => u.id === id)
      if (idx !== -1) { db.users[idx] = { ...db.users[idx], ...body }; saveDb(db); return makeResponse(config, db.users[idx]) }
    }
    if (method === 'delete') {
      db.users = db.users.filter((u) => u.id !== id); saveDb(db)
      return makeResponse(config, { message: 'User removed', id })
    }
  }

  // ── User Profiles (Staff/Accountants) ───────────────────────────────────
  if (path === '/admin/user-profiles' && method === 'get') {
    const roleFilter = params.role === 'staff' ? 'data_entry' : params.role
    const list = (roleFilter ? db.users.filter((u) => u.role === roleFilter) : db.users).map((u) => ({
      ...u,
      full_name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email || 'User',
      phone_number: u.phone_number || '',
      files_created: db.files.filter((f) => f.assigned_to?.includes(u.first_name)).length,
      customers_created: db.customers.filter((c) => c.assigned_staff_id === u.id).length,
      expenses_count: db.expenses.filter((e) => e.created_by_name?.includes(u.first_name)).length,
    }))
    return makeResponse(config, { data: list, total: list.length })
  }
  const upMatch = path.match(/^\/admin\/user-profiles\/([^/]+)$/)
  if (upMatch && method === 'get') {
    const user = db.users.find((u) => u.id === upMatch[1]) || db.users[0]
    return makeResponse(config, {
      ...user,
      full_name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || user?.email || 'User',
      phone_number: user?.phone_number || '',
      files_created: db.files.filter((f) => f.assigned_to?.includes(user?.first_name)).length,
      customers_created: db.customers.filter((c) => c.assigned_staff_id === user?.id).length,
      expenses_count: db.expenses.filter((e) => e.created_by_name?.includes(user?.first_name)).length,
      files_count: db.files.filter((f) => f.assigned_to?.includes(user?.first_name)).length,
      customers_count: db.customers.filter((c) => c.assigned_staff_id === user?.id).length,
      recent_files: db.files.slice(0, 4),
    })
  }

  // ── Admin & Customer Settings ───────────────────────────────────────────
  if (path === '/admin/settings/notification-preferences') {
    if (method === 'get') return makeResponse(config, { preferences: db.notification_preferences })
    if (method === 'put') { db.notification_preferences = { ...db.notification_preferences, ...(body.preferences || body) }; saveDb(db); return makeResponse(config, { preferences: db.notification_preferences }) }
  }
  if (path === '/admin/settings/session' && method === 'get') {
    return makeResponse(config, { active_sessions: 1, last_login: getCurrentDemoUser().last_login, device: 'Demo Browser Session' })
  }
  if (path === '/admin/settings/security' && method === 'get') {
    return makeResponse(config, {
      two_factor_authentication: { status: 'not_enabled', note: 'Optional in demo mode' },
      password_protection: { status: 'enabled', note: 'Simulated password protection active' },
      jwt_token_auth: { status: 'enabled', note: 'Mock session token stored locally in browser' },
      role_based_access: { status: 'enabled', note: 'Role-scoped navigation enabled for all 4 demo roles' },
      account_status: { status: 'enabled', note: 'Demo account is active' },
      two_factor_enabled: false,
      password_last_changed: '2025-10-01T10:00:00Z',
    })
  }
  if (path === '/portal/settings/notification-preferences') {
    if (method === 'get') return makeResponse(config, { preferences: db.customer_notification_preferences })
    if (method === 'put') { db.customer_notification_preferences = { ...db.customer_notification_preferences, ...(body.preferences || body) }; saveDb(db); return makeResponse(config, { preferences: db.customer_notification_preferences }) }
  }
  if (path === '/portal/settings/session' && method === 'get') {
    return makeResponse(config, { active_sessions: 1, last_login: getCurrentDemoUser().last_login, device: 'Demo Browser Session' })
  }
  if (path === '/portal/settings/security' && method === 'get') {
    return makeResponse(config, {
      two_factor_authentication: { status: 'not_enabled', note: 'Optional in demo mode' },
      password_protection: { status: 'enabled', note: 'Simulated password protection active' },
      jwt_token_auth: { status: 'enabled', note: 'Mock session token stored locally in browser' },
      role_based_access: { status: 'enabled', note: 'Customer portal access scoped' },
      account_status: { status: 'enabled', note: 'Demo account is active' },
      two_factor_enabled: false,
      password_last_changed: '2025-10-01T10:00:00Z',
    })
  }

  // ── Notifications ───────────────────────────────────────────────────────
  if (path === '/notifications' && method === 'get') {
    return makeResponse(config, {
      data: db.notifications,
      total: db.notifications.length,
      unread_count: db.notifications.filter((n) => !n.read).length,
    })
  }
  if (path === '/notifications/mark-all-read' && method === 'patch') {
    db.notifications = db.notifications.map((n) => ({ ...n, read: true })); saveDb(db)
    return makeResponse(config, { message: 'All marked as read' })
  }
  if (path === '/notifications/notify-admin' && method === 'post') {
    db.notifications.unshift({
      id: uid('n'),
      message: `${body.subject || 'Update'}: ${body.message || ''}`,
      read: false,
      created_at: new Date().toISOString(),
    })
    saveDb(db)
    return makeResponse(config, { message: 'Admin notified (demo)' })
  }
  const notifReadMatch = path.match(/^\/notifications\/([^/]+)\/read$/)
  if (notifReadMatch && method === 'patch') {
    const n = db.notifications.find((x) => x.id === notifReadMatch[1])
    if (n) { n.read = true; saveDb(db) }
    return makeResponse(config, { message: 'Marked as read' })
  }

  // ── Modifications & Admin Review Desk ───────────────────────────────────
  if (path === '/customer/modifications' || path === '/customer/modification-requests') {
    if (method === 'get') return makeResponse(config, db.modifications)
    if (method === 'post') {
      const user = getCurrentDemoUser()
      const created = {
        id: uid('mod'),
        entity_type: body.entity_type || 'customer',
        entity_id: body.entity_id || 'c-001',
        request_type: body.request_type || 'update',
        reason: body.reason || body.description || 'Requested update via demo portal',
        status: 'pending',
        created_at: new Date().toISOString(),
        submitted_by_name: `${user.first_name} ${user.last_name}`.trim() || user.email,
        submitted_by_role: user.role,
      }
      db.modifications.unshift(created); saveDb(db)
      return makeResponse(config, created, 201)
    }
  }
  if (path === '/admin/modifications/pipeline' && method === 'get') {
    return makeResponse(config, db.modifications)
  }
  const modEvalMatch = path.match(/^\/admin\/modifications\/pipeline\/([^/]+)\/evaluate$/)
  if (modEvalMatch && method === 'post') {
    const ticket = db.modifications.find((m) => m.id === modEvalMatch[1])
    if (ticket) {
      ticket.status = body.decision || 'completed'
      ticket.decision_note = body.note || ''
      ticket.reviewed_by_name = `${getCurrentDemoUser().first_name} ${getCurrentDemoUser().last_name}`.trim()
      ticket.reviewed_at = new Date().toISOString()
      saveDb(db)
    }
    return makeResponse(config, ticket || { id: modEvalMatch[1], status: body.decision })
  }

  // ── Service Requests ────────────────────────────────────────────────────
  if (path === '/service-requests/consultants' && method === 'get') {
    return makeResponse(
      config,
      db.users.filter((u) => u.role === 'data_entry' || u.role === 'admin').map((u) => ({
        id: u.id,
        name: `${u.first_name} ${u.last_name}`.trim(),
        first_name: u.first_name,
        last_name: u.last_name,
        email: u.email,
        phone: u.phone_number,
        role: u.role,
      }))
    )
  }
  if (path === '/service-requests') {
    if (method === 'get') {
      const list = params.consultant_id
        ? db.service_requests.filter((sr) => sr.consultant_id === params.consultant_id)
        : db.service_requests
      return makeResponse(config, list)
    }
    if (method === 'post') {
      const consultant = db.users.find((u) => u.id === body.consultant_id)
      const created = {
        ...body,
        id: uid('sr'),
        status: 'pending',
        consultant_name: consultant ? `${consultant.first_name} ${consultant.last_name}`.trim() : 'Aditya Rao',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        viewed_by_consultant: false,
      }
      db.service_requests.unshift(created); saveDb(db)
      return makeResponse(config, created, 201)
    }
  }
  const srStatusMatch = path.match(/^\/service-requests\/([^/]+)\/status$/)
  if (srStatusMatch && method === 'patch') {
    const sr = db.service_requests.find((s) => s.id === srStatusMatch[1])
    if (sr) {
      sr.status = body.status
      if (body.remarks) sr.remarks = body.remarks
      sr.updated_at = new Date().toISOString()
      saveDb(db)
    }
    return makeResponse(config, sr || { id: srStatusMatch[1] })
  }
  const srReadMatch = path.match(/^\/service-requests\/([^/]+)\/read$/)
  if (srReadMatch && method === 'patch') {
    const sr = db.service_requests.find((s) => s.id === srReadMatch[1])
    if (sr) { sr.viewed_by_consultant = true; sr.viewed_at = new Date().toISOString(); saveDb(db) }
    return makeResponse(config, sr || { id: srReadMatch[1] })
  }

  // ── Customer Portal ─────────────────────────────────────────────────────
  if (path === '/customer/dashboard' && method === 'get') {
    const cust = db.customers[0]
    const custFiles = db.files.filter((f) => f.customer_id === cust?.id || f.customer_name === cust?.full_name)
    const user = getCurrentDemoUser()
    return makeResponse(config, {
      user,
      customer: cust,
      customer_id: cust?.id,
      dashboard: {
        allocated_staff: {
          id: 'u-staff-1',
          name: 'Aditya Rao',
          email: 'staff@autonidhi.demo',
          phone: '9820001002',
        },
        files_needing_attention: custFiles
          .filter((f) => ['draft', 'login', 'under_process'].includes(String(f.status).toLowerCase()))
          .map((f) => ({ file_number: f.file_number, status: f.status, days_old: 5 })),
        total_files: custFiles.length,
        active_files: custFiles.filter((f) => !['completed', 'cancelled'].includes(f.status)).length,
        verified_docs: db.customer_documents.filter((d) => d.status === 'verified').length,
        pending_docs: db.customer_documents.filter((d) => d.status !== 'verified').length,
      },
      stats: {
        total_files: custFiles.length,
        active_files: custFiles.filter((f) => !['completed', 'cancelled'].includes(f.status)).length,
        verified_docs: db.customer_documents.filter((d) => d.status === 'verified').length,
        pending_docs: db.customer_documents.filter((d) => d.status !== 'verified').length,
      },
      files: custFiles,
      recent_files: custFiles.slice(0, 3),
    })
  }
  if (path === '/portal/profile' && method === 'get') {
    return makeResponse(config, { ...db.customers[0], customer_id: db.customers[0]?.id })
  }
  if (path === '/portal/files' && method === 'get') {
    return makeResponse(config, db.files.slice(0, 4))
  }
  const portalFileDetailMatch = path.match(/^\/portal\/files\/([^/]+)$/)
  if (portalFileDetailMatch && method === 'get') {
    const file = db.files.find((f) => f.id === portalFileDetailMatch[1] || f.file_number === portalFileDetailMatch[1]) || db.files[0]
    return makeResponse(config, {
      ...file,
      documents: db.customer_documents.slice(0, 5),
      history: [
        { id: 'h-1', type: 'file_created', timestamp: file.created_at, title: 'File Created', actor: 'System' },
        { id: 'h-2', type: 'status_changed', timestamp: file.updated_at || file.created_at, title: 'Status Updated', description: `Current status: ${String(file.status).replace(/_/g, ' ')}`, new_status: file.status, actor: file.assigned_to || 'Aditya Rao' },
      ],
    })
  }
  if (path === '/portal/payments' && method === 'get') {
    return makeResponse(
      config,
      db.payments_in.slice(0, 4).map((p) => {
        const file = db.files.find((f) => f.id === p.file_id || f.file_number === p.file_number)
        return {
          ...p,
          file_number: p.file_number || '',
          file_type: p.file_type || file?.file_type || 'new_vehicle',
          payment_mode: p.payment_mode || 'UPI',
          payment_amount: Number(p.payment_amount ?? p.paid_amount ?? 0),
          paid_amount: Number(p.paid_amount ?? p.payment_amount ?? 0),
          remaining_amount: Number(p.remaining_amount ?? 0),
          remarks: p.remarks || '',
        }
      })
    )
  }
  if (path === '/portal/insurance' && method === 'get') {
    return makeResponse(
      config,
      db.insurance_payments
        .filter((i) => !i.is_deleted)
        .map((i) => ({
          ...i,
          company_name: i.company_name || i.insurance_company || i.payee_name || '',
          insurance_type_name: i.insurance_type_name || i.insurance_type || 'Comprehensive',
          policy_number: i.policy_number || '',
          file_number: i.file_number || '',
          premium_amount: Number(i.premium_amount ?? i.amount ?? 0),
        }))
    )
  }
  if (path === '/portal/documents' && method === 'get') {
    return makeResponse(config, db.customer_documents)
  }
  const portalDocUpload = path.match(/^\/portal\/documents\/([^/]+)\/upload$/)
  if (portalDocUpload && method === 'post') {
    const docId = portalDocUpload[1]
    const file = config.data instanceof FormData ? (config.data.get('upload') as File | null) : null
    const doc = db.customer_documents.find((d) => d.id === docId)
    if (doc) {
      doc.status = 'pending_review'
      doc.file_name = file?.name || 'uploaded_demo_doc.pdf'
      doc.file_size = file?.size || 245760
      doc.uploaded_at = new Date().toISOString()
      saveDb(db)
      return makeResponse(config, doc)
    }
    return makeResponse(config, { id: docId, status: 'pending_review' })
  }
  const portalDocDownload = path.match(/^\/portal\/documents\/([^/]+)\/download$/)
  if (portalDocDownload && method === 'get') {
    const doc = db.customer_documents.find((d) => d.id === portalDocDownload[1])
    const content = `Auto-Nidhi Portfolio Demo\nDocument: ${doc?.label || portalDocDownload[1]}\nFile: ${doc?.file_name || 'demo.txt'}\nNote: Synthetic demo placeholder file.`
    return makeResponse(config, new Blob([content], { type: 'text/plain' }) as any)
  }
  const portalDocDel = path.match(/^\/portal\/documents\/([^/]+)$/)
  if (portalDocDel && method === 'delete') {
    const doc = db.customer_documents.find((d) => d.id === portalDocDel[1])
    if (doc) {
      doc.status = 'missing'
      doc.file_name = null
      doc.file_size = null
      doc.uploaded_at = null
      doc.rejection_reason = null
      saveDb(db)
    }
    return makeResponse(config, { message: 'Document removed successfully' })
  }
  if (path === '/portal/rto' && method === 'get') {
    return makeResponse(
      config,
      db.files.slice(0, 3).map((f) => ({
        file_id: f.id,
        file_number: f.file_number,
        file_type: f.file_type,
        file_status: f.status,
        rto_info: {
          id: `rto-info-${f.id}`,
          rto_amount: 12500,
          screening_report_status: 'Approved',
          rto_district: 'MH-12 (Pune)',
          permit_number: `PER-${f.file_number.replace(/\D/g, '')}`,
          rto_transfer_status: f.status === 'completed' ? 'Completed' : 'In Process',
          has_fitness_certificate: f.status === 'completed' || f.status === 'disbursed',
          has_noc: f.file_type === 'renewal',
        },
        payments: [
          {
            id: `pmt-${f.id}`,
            payment_date: '2025-10-14',
            payment_mode: 'upi',
            amount: 2500,
            utr_no: 'UTRDEMO883928',
            remarks: 'RTO Screening & Tax Deposit (Demo)',
          },
        ],
        documents: [
          { id: `doc-${f.id}-rc`, document_type: 'vehicle_rc', original_filename: 'Vehicle_RC_Demo.pdf', status: 'verified', uploaded_at: f.created_at },
        ],
      }))
    )
  }
  if (path === '/portal/rto/request' && method === 'post') {
    return makeResponse(config, {
      status: 'success',
      message: 'RTO Service Request logged in demo mode.',
      data: { file_id: body.file_id, rto_transfer_status: 'Submitted', remarks: body.remarks },
    })
  }

  // Fallback — never hit a live server
  if (method === 'get') {
    return makeResponse(config, [])
  }
  return makeResponse(config, { message: 'Demo action completed', data: body })
}
