/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react'
import { Users, FolderOpen, TrendingUp, TrendingDown, ClipboardList, BarChart2 } from 'lucide-react'
import PageHeader from '../../components/app/PageHeader'
import api from '../../api/axios'

/* ── Colour palette ─────────────────────────────────────────────────── */
const BRAND  = '#6366f1'
const GREEN  = '#22c55e'
const RED    = '#f43f5e'
const AMBER  = '#f59e0b'
const CYAN   = '#06b6d4'
const PURPLE = '#8b5cf6'

const PIE_COLORS = [BRAND, PURPLE, CYAN, AMBER]

const STATUS_COLORS: Record<string, string> = {
  draft:         '#94a3b8',
  login:         '#3b82f6',
  under_process: '#f59e0b',
  sanctioned:    '#8b5cf6',
  disbursed:     '#06b6d4',
  completed:     '#22c55e',
  cancelled:     '#ef4444',
}

/* ── Helpers ─────────────────────────────────────────────────────────── */
function fmtINR(n: number) {
  if (n >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(1)}Cr`
  if (n >= 1_00_000)    return `₹${(n / 1_00_000).toFixed(1)}L`
  if (n >= 1_000)       return `₹${(n / 1_000).toFixed(1)}K`
  return `₹${n}`
}

function capitalize(s: string) {
  return s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

/* ── KPI Card ─────────────────────────────────────────────────────────── */
function KPI({ icon, label, value, color }: {
  icon: React.ReactNode; label: string; value: string | number; color: string
}) {
  return (
    <div style={{
      background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14,
      padding: '18px 20px', borderTop: `3px solid ${color}`,
      boxShadow: '0 1px 4px rgba(0,0,0,.05)',
      display: 'flex', alignItems: 'center', gap: 14,
    }}>
      <div style={{
        width: 42, height: 42, borderRadius: 12,
        background: color + '18', color,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: '.75rem', color: '#94a3b8', fontWeight: 500, marginBottom: 2 }}>{label}</div>
        <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>{value}</div>
      </div>
    </div>
  )
}

/* ── Section wrapper ──────────────────────────────────────────────────── */
function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14,
      padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,.05)',
      minWidth: 0,
    }}>
      <div style={{ fontSize: '.92rem', fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>
        {title}
      </div>
      {children}
    </div>
  )
}

/* ── Native SVG Donut Chart ───────────────────────────────────────────── */
function DonutChart({ data }: { data: Array<{ name: string; value: number }> }) {
  const total = data.reduce((sum, d) => sum + Number(d.value || 0), 0)
  if (total === 0) {
    return <div style={{ padding: '60px 0', textAlign: 'center', color: '#94a3b8' }}>No customer type data</div>
  }
  const r = 64
  const c = 2 * Math.PI * r
  let offset = 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <svg viewBox="0 0 180 180" width="180" height="180" style={{ display: 'block' }}>
        {data.map((d, i) => {
          const val = Number(d.value || 0)
          const frac = val / total
          const dash = frac * c
          const currentOffset = offset
          offset += dash
          return (
            <circle
              key={d.name}
              cx="90"
              cy="90"
              r={r}
              fill="none"
              stroke={PIE_COLORS[i % PIE_COLORS.length]}
              strokeWidth="28"
              strokeDasharray={`${dash} ${c - dash}`}
              strokeDashoffset={-currentOffset}
              transform="rotate(-90 90 90)"
            >
              <title>{`${d.name}: ${val} (${Math.round(frac * 100)}%)`}</title>
            </circle>
          )
        })}
        <text x="90" y="86" textAnchor="middle" fill="#0f172a" fontSize="22" fontWeight="800">
          {total}
        </text>
        <text x="90" y="104" textAnchor="middle" fill="#94a3b8" fontSize="11">
          Customers
        </text>
      </svg>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center' }}>
        {data.map((d, i) => (
          <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '.82rem', color: '#334155' }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: PIE_COLORS[i % PIE_COLORS.length], display: 'inline-block' }} />
            <span>{d.name}:</span>
            <strong>{d.value}</strong>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Grouped Bar Chart (Staff Performance) ────────────────────────────── */
function GroupedBarChart({ data }: { data: Array<{ name: string; customers: number; files: number }> }) {
  const maxVal = Math.max(1, ...data.flatMap((d) => [Number(d.customers || 0), Number(d.files || 0)]))
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: 190, padding: '16px 12px 0', borderBottom: '1px solid #e2e8f0', gap: 20 }}>
        {data.map((d) => {
          const cPct = Math.round((Number(d.customers || 0) / maxVal) * 100)
          const fPct = Math.round((Number(d.files || 0) / maxVal) * 100)
          return (
            <div key={d.name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, maxWidth: 160, height: '100%', justifyContent: 'flex-end' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, width: '100%', justifyContent: 'center', height: '100%' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                  <span style={{ fontSize: '.72rem', fontWeight: 700, color: BRAND, marginBottom: 4 }}>{d.customers}</span>
                  <div title={`Customers: ${d.customers}`} style={{ width: 28, height: `${Math.max(8, cPct)}%`, background: BRAND, borderRadius: '6px 6px 0 0' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                  <span style={{ fontSize: '.72rem', fontWeight: 700, color: CYAN, marginBottom: 4 }}>{d.files}</span>
                  <div title={`Files: ${d.files}`} style={{ width: 28, height: `${Math.max(8, fPct)}%`, background: CYAN, borderRadius: '6px 6px 0 0' }} />
                </div>
              </div>
              <div style={{ fontSize: '.78rem', fontWeight: 600, color: '#475569', marginTop: 8 }}>{d.name}</div>
            </div>
          )
        })}
      </div>
      <div style={{ display: 'flex', gap: 18, justifyContent: 'center', fontSize: '.78rem', color: '#475569' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: BRAND, display: 'inline-block' }} /> Customers
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: CYAN, display: 'inline-block' }} /> Files
        </span>
      </div>
    </div>
  )
}

/* ── Horizontal Bar Chart (File Pipeline) ─────────────────────────────── */
function HorizontalBarChart({ data }: { data: Array<{ status: string; count: number }> }) {
  const maxVal = Math.max(1, ...data.map((d) => Number(d.count || 0)))
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {data.map((entry) => {
        const count = Number(entry.count || 0)
        const pct = Math.round((count / maxVal) * 100)
        const color = STATUS_COLORS[entry.status] || '#94a3b8'
        return (
          <div key={entry.status} style={{ display: 'grid', gridTemplateColumns: '120px 1fr 36px', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: '.8rem', color: '#475569', fontWeight: 600, textAlign: 'right' }}>
              {capitalize(entry.status)}
            </div>
            <div style={{ height: 22, background: '#f1f5f9', borderRadius: 6, overflow: 'hidden' }}>
              <div
                title={`${capitalize(entry.status)}: ${count}`}
                style={{ width: `${count > 0 ? Math.max(6, pct) : 0}%`, height: '100%', background: color, borderRadius: 6 }}
              />
            </div>
            <div style={{ fontSize: '.82rem', fontWeight: 700, color: '#0f172a' }}>{count}</div>
          </div>
        )
      })}
    </div>
  )
}

/* ── Dual Line Chart (Payment IN vs OUT) ──────────────────────────────── */
function TrendLineChart({ data }: { data: Array<{ month: string; payment_in: number; payment_out: number }> }) {
  const width = 460
  const height = 210
  const padL = 52
  const padR = 16
  const padT = 18
  const padB = 30
  const innerW = width - padL - padR
  const innerH = height - padT - padB

  const maxVal = Math.max(1, ...data.flatMap((d) => [Number(d.payment_in || 0), Number(d.payment_out || 0)]))
  const xStep = data.length > 1 ? innerW / (data.length - 1) : innerW

  const toX = (i: number) => padL + i * xStep
  const toY = (v: number) => padT + innerH - (v / maxVal) * innerH

  const inPoints = data.map((d, i) => `${toX(i)},${toY(Number(d.payment_in || 0))}`).join(' ')
  const outPoints = data.map((d, i) => `${toX(i)},${toY(Number(d.payment_out || 0))}`).join(' ')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padT + innerH - t * innerH
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#f1f5f9" strokeWidth="1" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#94a3b8">
                {fmtINR(Math.round(maxVal * t))}
              </text>
            </g>
          )
        })}

        <polyline fill="none" stroke={GREEN} strokeWidth="2.5" points={inPoints} />
        <polyline fill="none" stroke={RED} strokeWidth="2.5" points={outPoints} />

        {data.map((d, i) => (
          <g key={d.month}>
            <circle cx={toX(i)} cy={toY(Number(d.payment_in || 0))} r="4" fill={GREEN}>
              <title>{`${d.month} Payment IN: ${fmtINR(d.payment_in)}`}</title>
            </circle>
            <circle cx={toX(i)} cy={toY(Number(d.payment_out || 0))} r="4" fill={RED}>
              <title>{`${d.month} Payment OUT: ${fmtINR(d.payment_out)}`}</title>
            </circle>
            <text x={toX(i)} y={height - 8} textAnchor="middle" fontSize="11" fill="#64748b">
              {d.month}
            </text>
          </g>
        ))}
      </svg>

      <div style={{ display: 'flex', gap: 18, justifyContent: 'center', fontSize: '.78rem', color: '#475569' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: GREEN, display: 'inline-block' }} /> Payment IN
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: RED, display: 'inline-block' }} /> Payment OUT
        </span>
      </div>
    </div>
  )
}

/* ── Vertical Bar Chart (New Customers by Month) ──────────────────────── */
function MonthlyBarChart({ data }: { data: Array<{ month: string; count: number }> }) {
  const maxVal = Math.max(1, ...data.map((d) => Number(d.count || 0)))
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: 210, padding: '20px 10px 0', borderBottom: '1px solid #e2e8f0', gap: 12 }}>
      {data.map((d) => {
        const val = Number(d.count || 0)
        const pct = Math.round((val / maxVal) * 100)
        return (
          <div key={d.month} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, height: '100%', justifyContent: 'flex-end' }}>
            <span style={{ fontSize: '.72rem', fontWeight: 700, color: BRAND, marginBottom: 4 }}>{val}</span>
            <div title={`${d.month}: ${val}`} style={{ width: '100%', maxWidth: 36, height: `${val > 0 ? Math.max(10, pct) : 0}%`, background: BRAND, borderRadius: '6px 6px 0 0' }} />
            <span style={{ fontSize: '.75rem', color: '#64748b', marginTop: 8 }}>{d.month}</span>
          </div>
        )
      })}
    </div>
  )
}

/* ── Main Component ───────────────────────────────────────────────────── */
export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<string | null>(null)

  const load = () => {
    setLoading(true)
    setError(null)
    api.get('/analytics/summary')
      .then((res) => {
        setData(res.data)
        setLastUpdated(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }))
      })
      .catch((e: any) => setError(e?.response?.data?.detail || 'Failed to load analytics data'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  if (loading) {
    return (
      <div style={{ padding: '80px 0', textAlign: 'center', color: '#94a3b8' }}>
        Loading analytics…
      </div>
    )
  }

  if (error || !data) {
    return (
      <div style={{ padding: '60px 0', textAlign: 'center' }}>
        <div style={{ color: '#ef4444', marginBottom: 16 }}>{error || 'No analytics data returned'}</div>
        <button
          onClick={load}
          style={{
            padding: '8px 20px', borderRadius: 8, border: '1px solid #6366f1',
            background: '#6366f1', color: '#fff', cursor: 'pointer', fontSize: '.85rem', fontWeight: 600,
          }}
        >
          Retry
        </button>
      </div>
    )
  }

  const mod = data.modification_requests ?? {}
  const customerTypeSplit = data.customer_type_split ?? []
  const staffPerformance  = data.staff_performance   ?? []
  const filePipeline      = data.file_pipeline       ?? []
  const paymentTrends     = data.payment_trends      ?? []
  const newCustomers      = data.new_customers_by_month ?? []

  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle={`Business overview — last 6 months${lastUpdated ? ` · Updated at ${lastUpdated}` : ''}`}
      />

      {/* ── KPI Row ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: 14, marginBottom: 24,
      }}>
        <KPI icon={<Users size={20} />}         label="Total Customers"    value={data.total_customers ?? 0}  color={BRAND}  />
        <KPI icon={<FolderOpen size={20} />}    label="Total Files"        value={filePipeline.reduce((a: number, b: any) => a + b.count, 0)} color={CYAN}   />
        <KPI icon={<TrendingUp size={20} />}    label="Payment IN (6 mo)"  value={fmtINR(paymentTrends.reduce((a: number, b: any) => a + b.payment_in,  0))} color={GREEN}  />
        <KPI icon={<TrendingDown size={20} />}  label="Payment OUT (6 mo)" value={fmtINR(paymentTrends.reduce((a: number, b: any) => a + b.payment_out, 0))} color={RED}    />
        <KPI icon={<ClipboardList size={20} />} label="Pending Requests"   value={mod?.pending  ?? 0}     color={AMBER}  />
        <KPI icon={<BarChart2 size={20} />}     label="Resolved Requests"  value={mod?.approved ?? 0}     color={PURPLE} />
      </div>

      {/* ── Row 1: Customer Donut + Staff Bar ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 16 }}>
        <ChartCard title="Customers by Type">
          <DonutChart data={customerTypeSplit} />
        </ChartCard>

        <ChartCard title="Staff Performance — Customers & Files">
          {staffPerformance.length === 0 ? (
            <div style={{ padding: '60px 0', textAlign: 'center', color: '#94a3b8' }}>No staff data available</div>
          ) : (
            <GroupedBarChart data={staffPerformance} />
          )}
        </ChartCard>
      </div>

      {/* ── Row 2: File Pipeline ── */}
      <div style={{ marginBottom: 16 }}>
        <ChartCard title="File Pipeline by Status">
          {filePipeline.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: '#94a3b8' }}>No file pipeline data</div>
          ) : (
            <HorizontalBarChart data={filePipeline} />
          )}
        </ChartCard>
      </div>

      {/* ── Row 3: Payment Trends Line + Customer Registrations Bar ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 16 }}>
        <ChartCard title="Payment IN vs OUT — Last 6 Months">
          {paymentTrends.length === 0 ? (
            <div style={{ padding: '60px 0', textAlign: 'center', color: '#94a3b8' }}>No payment trend data</div>
          ) : (
            <TrendLineChart data={paymentTrends} />
          )}
        </ChartCard>

        <ChartCard title="New Customer Registrations — Last 6 Months">
          {newCustomers.length === 0 ? (
            <div style={{ padding: '60px 0', textAlign: 'center', color: '#94a3b8' }}>No registration data</div>
          ) : (
            <MonthlyBarChart data={newCustomers} />
          )}
        </ChartCard>
      </div>

      {/* ── Modification Request Summary ── */}
      <ChartCard title="Modification Requests Summary">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 12 }}>
          {[
            { label: 'Total',    value: mod?.total ?? 0,    color: BRAND  },
            { label: 'Pending',  value: mod?.pending ?? 0,  color: AMBER  },
            { label: 'Approved', value: mod?.approved ?? 0, color: GREEN  },
            { label: 'Rejected', value: mod?.rejected ?? 0, color: RED    },
          ].map(({ label, value, color }) => (
            <div key={label} style={{
              textAlign: 'center', background: color + '0d',
              border: `1px solid ${color}30`, borderRadius: 10, padding: '14px 12px',
            }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color }}>{value}</div>
              <div style={{ fontSize: '.78rem', color: '#94a3b8', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>
      </ChartCard>
    </div>
  )
}
