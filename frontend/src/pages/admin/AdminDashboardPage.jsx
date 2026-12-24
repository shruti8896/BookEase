import { CalendarCheck, CalendarClock, CalendarDays, CalendarX, CircleCheck, Scissors } from 'lucide-react'
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx'
import StatCard from '../../components/admin/StatCard.jsx'
import Card from '../../components/ui/Card.jsx'
import ButtonLink from '../../components/ui/ButtonLink.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import { fetchAdminAppointments, fetchAdminStats } from '../../api/adminApi.js'
import { getErrorMessage } from '../../api/errors.js'
import { useAdminData } from '../../hooks/useAdminData.js'
import { formatDateIST, formatDateKey, formatTimeIST } from '../../utils/format.js'

const UPCOMING_COUNT = 8

// Stats + the next few booked appointments.
async function loadDashboard() {
  const [stats, booked] = await Promise.all([
    fetchAdminStats(),
    // The newest 100 booked appointments (the API maximum) — plenty for a small salon.
    fetchAdminAppointments({ status: 'booked', limit: 100 }),
  ])
  const now = Date.now()
  const upcoming = booked.appointments
    .filter((appointment) => new Date(appointment.startAt).getTime() > now)
    .sort((a, b) => new Date(a.startAt) - new Date(b.startAt))
    .slice(0, UPCOMING_COUNT)
  return { stats, upcoming }
}

function AdminDashboardPage() {
  const { data, error, isLoading, reload } = useAdminData(loadDashboard)

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        description={data ? `Today is ${formatDateKey(data.stats.date)} (salon time).` : 'An overview of the salon.'}
      />

      {isLoading && <LoadingState message="Loading dashboard…" />}
      {error && <ErrorMessage message={getErrorMessage(error)} onRetry={reload} />}

      {!isLoading && data && (
        <div className="space-y-8">
          <section aria-label="Statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard icon={CalendarDays} label="Total appointments" value={data.stats.totalAppointments} />
            <StatCard icon={CalendarClock} label="Today's appointments" value={data.stats.todayAppointments} tone="accent" />
            <StatCard icon={CalendarCheck} label="Booked (not yet done)" value={data.stats.bookedAppointments} tone="info" />
            <StatCard icon={CircleCheck} label="Completed" value={data.stats.completedAppointments} tone="success" />
            <StatCard icon={CalendarX} label="Cancelled" value={data.stats.cancelledAppointments} tone="danger" />
            <StatCard icon={Scissors} label="Active services" value={data.stats.activeServices} />
          </section>

          <Card as="section" aria-labelledby="upcoming-heading">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 id="upcoming-heading" className="font-display text-xl font-semibold text-stone-900">
                Upcoming appointments
              </h2>
              <ButtonLink to="/admin/appointments" variant="ghost">
                See all
              </ButtonLink>
            </div>

            {data.upcoming.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No upcoming appointments"
                description="New bookings will show up here."
              />
            ) : (
              <ul className="divide-y divide-stone-100">
                {data.upcoming.map((appointment) => (
                  <li key={appointment.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <p className="font-medium text-stone-900">{appointment.customer?.name ?? 'Deleted customer'}</p>
                      <p className="text-sm text-stone-600">{appointment.serviceName}</p>
                    </div>
                    <p className="text-sm text-stone-700">
                      {formatDateIST(appointment.startAt)} · {formatTimeIST(appointment.startAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </>
  )
}

export default AdminDashboardPage
