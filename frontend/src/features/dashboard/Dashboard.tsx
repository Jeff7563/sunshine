import { PageTitle, SectionTitle } from '@/components';
const Dashboard = () => {
  const stats = [
    { label: 'Total Users', value: '1,248', delta: '+12.5%' },
    { label: 'Active Roles', value: '18', delta: '+2.1%' },
    { label: 'Enabled Modules', value: '42', delta: '+5.4%' },
    { label: 'Pending Requests', value: '26', delta: '-3.2%' },
  ];

  const recentActivities = [
    { action: 'Created role "Claims Manager"', time: '2 min ago' },
    { action: 'Updated module permission matrix', time: '14 min ago' },
    { action: 'Invited 3 new users', time: '38 min ago' },
    { action: 'Archived legacy resource policy', time: '1 hr ago' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Control Panel</p>
            <PageTitle className="tracking-tight">Dashboard</PageTitle>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <button className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100">
              Export
            </button>
            <button className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-700">
              New Assignment
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-5 py-6 sm:px-8 sm:py-8">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <article
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <p className="text-sm font-medium text-slate-500">{item.label}</p>
              <div className="mt-2 flex items-end justify-between gap-3">
                <SectionTitle className="text-2xl font-semibold tracking-tight">{item.value}</SectionTitle>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-semibold ${
                    item.delta.startsWith('+') ? 'bg-primary-100 text-primary-700' : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {item.delta}
                </span>
              </div>
            </article>
          ))}
        </section>

        <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between">
              <SectionTitle as="h3" className="text-base font-semibold">Recent Activity</SectionTitle>
              <button className="text-sm font-medium text-slate-600 transition hover:text-slate-900">View all</button>
            </div>

            <ul className="mt-4 space-y-3">
              {recentActivities.map((item) => (
                <li
                  key={item.action}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3"
                >
                  <p className="text-sm font-medium text-slate-800">{item.action}</p>
                  <span className="text-xs text-slate-500">{item.time}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <SectionTitle as="h3" className="text-base font-semibold">Quick Actions</SectionTitle>
            <div className="mt-4 grid grid-cols-1 gap-3">
              <button className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-100">
                Manage Users
              </button>
              <button className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-100">
                Edit Roles
              </button>
              <button className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-100">
                Configure Modules
              </button>
              <button className="rounded-lg border border-slate-900 bg-slate-900 px-4 py-2 text-left text-sm font-medium text-white transition hover:bg-slate-700">
                Open RBAC Matrix
              </button>
            </div>
          </article>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;