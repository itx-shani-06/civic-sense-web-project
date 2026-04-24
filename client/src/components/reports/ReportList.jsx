import { useReports } from '../../context/ReportContext.jsx';
import { CATEGORIES, STATUSES } from '../../utils/constants.js';
import ReportCard from './ReportCard.jsx';
import { SkeletonList } from '../common/SkeletonLoader.jsx';

export default function ReportList() {
  const { reports, loading, filters, setFilters } = useReports();

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <select
          className="input max-w-[160px]"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          className="input max-w-[160px]"
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          className="input max-w-[160px]"
          value={filters.sort}
          onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
        >
          <option value="">Newest</option>
          <option value="upvotes">Most upvoted</option>
        </select>
      </div>

      {loading ? (
        <SkeletonList count={4} />
      ) : reports.length === 0 ? (
        <div className="card p-6 text-center text-slate-500">No reports found.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reports.map((r) => (
            <ReportCard key={r._id} report={r} />
          ))}
        </div>
      )}
    </section>
  );
}
