import { Link } from 'react-router-dom';
import { useReports } from '../../context/ReportContext.jsx';
import { STATUS_BADGE } from '../../utils/constants.js';

export default function Leaderboard() {
  const { leaderboard } = useReports();

  return (
    <aside className="card p-4">
      <h3 className="font-semibold mb-3">Top Reported Issues</h3>
      {leaderboard.length === 0 ? (
        <p className="text-sm text-slate-500">No reports yet.</p>
      ) : (
        <ol className="space-y-3">
          {leaderboard.map((r, i) => (
            <li key={r._id} className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <Link to={`/reports/${r._id}`} className="block truncate font-medium hover:underline">
                  {r.title}
                </Link>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className={`badge ${STATUS_BADGE[r.status] || 'bg-slate-100'}`}>{r.status}</span>
                  <span>▲ {r.upvoteCount ?? r.upvotes?.length ?? 0}</span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}
