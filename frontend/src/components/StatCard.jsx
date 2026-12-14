import {
  Award,
  ChartNoAxesColumnIncreasing,
  Send,
  UsersRound,
  ArrowUpRight,
} from "lucide-react";

const icons = {
  send: Send,
  users: UsersRound,
  award: Award,
  chart: ChartNoAxesColumnIncreasing,
};

export default function StatCard({ label, value, detail, icon, trend }) {
  const Icon = icons[icon];

  return (
    <article className="rounded-xl border border-line bg-panel p-4 transition hover:border-slate-600 sm:p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-400">{label}</span>
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent/10 text-blue-300">
          <Icon size={16} />
        </span>
      </div>

      <div className="mt-4 flex items-end justify-between">
        <strong className="text-3xl font-semibold tracking-tight text-slate-100">
          {value}
        </strong>

        {trend && trend !== "N/A" && (
          <span className="mb-1 flex items-center gap-0.5 text-xs text-emerald-400">
            <ArrowUpRight size={14} />
            {trend}
          </span>
        )}
      </div>

      <p className="mt-1.5 text-xs text-slate-500">{detail}</p>
    </article>
  );
}
