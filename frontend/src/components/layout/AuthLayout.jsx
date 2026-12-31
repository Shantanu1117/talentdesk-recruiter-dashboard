import { BriefcaseBusiness, CalendarClock, CheckCircle2, Star } from 'lucide-react';

const HIGHLIGHTS = [
  'Structured candidate evaluation across all 8 mandatory fields',
  'Dual Table, Card Grid & Kanban views synced to MongoDB',
  'Evaluation scorecards, follow-up tasks, comparisons & CSV export'
];

export const AuthLayout = ({ title, subtitle, children }) => {
  return (
    <div className="td-workspace-bg min-h-screen flex">
      <div className="relative hidden overflow-hidden lg:flex lg:w-[46%] xl:w-[44%] flex-col justify-between td-auth-panel px-12 py-10 text-white">
        <div className="pointer-events-none absolute inset-0 td-grid-overlay opacity-75" />
        <div className="pointer-events-none absolute -right-20 top-24 h-72 w-72 rounded-full bg-[#36A886]/20 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/25 bg-[#16866A]/25 text-emerald-300 shadow-lg">
            <BriefcaseBusiness className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-base font-bold tracking-tight leading-none">TalentDesk</p>
            <p className="mt-1 text-[11px] font-medium text-emerald-200/75 leading-none">
              Recruiter Workspace
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Enterprise Hiring Workspace
            </span>
            <h1 className="mt-5 font-display text-3xl xl:text-4xl font-semibold tracking-tight leading-[1.15] text-white">
              Hire with clarity, discipline, and momentum.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Evaluate talent faster with crisp applicant tables, structured scorecards, live pipeline journeys, and coordinated interview schedules.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-1">
            <div className="td-float-slow rounded-xl border border-white/12 bg-white/8 p-4 backdrop-blur-md shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E6F4EF] text-xs font-bold text-[#0F5E4B]">
                    RS
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Rahul Sharma</p>
                    <p className="text-[11px] text-slate-300">Software Engineer · Infosys · Bengaluru</p>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-400/35 bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200">
                  Shortlisted
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-slate-300 tabular-nums">
                <span>3 yrs exp · ₹8 LPA · 2 yrs tenure</span>
                <span className="inline-flex items-center gap-0.5 text-amber-300">
                  <Star className="h-3 w-3 fill-amber-300" />
                  <Star className="h-3 w-3 fill-amber-300" />
                  <Star className="h-3 w-3 fill-amber-300" />
                  <Star className="h-3 w-3 fill-amber-300" />
                </span>
              </div>
            </div>

            <div className="td-float-delayed ml-8 flex items-center justify-between rounded-xl border border-white/12 bg-[#101715]/70 px-4 py-3 backdrop-blur-md shadow-xl">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16866A]/25 text-emerald-300">
                  <CalendarClock className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">Technical Round · Online</p>
                  <p className="text-[11px] text-slate-400">Tomorrow · 11:00 AM · 60 min</p>
                </div>
              </div>
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </div>
          </div>

          <ul className="space-y-2.5 pt-2">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-xs text-slate-300">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          TalentDesk Recruiter Workspace · Independent demonstration project
        </p>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-[440px]">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-graphite-900 text-emerald-300 shadow-sm">
              <BriefcaseBusiness className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-slate-900 leading-none">TalentDesk</p>
              <p className="mt-1 text-[11px] text-slate-500 leading-none">Recruiter Workspace</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-elevated sm:p-9">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">{title}</h2>
              {subtitle && <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>}
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
