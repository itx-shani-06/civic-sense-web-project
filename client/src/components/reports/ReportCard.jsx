import { Link } from 'react-router-dom';
import { STATUS_BADGE } from '../../utils/constants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useReports } from '../../context/ReportContext.jsx';
import toast from 'react-hot-toast';

export default function ReportCard({ report }) {
  const { user } = useAuth();
  const { toggleUpvote } = useReports();
  const hasUpvoted = user && report.upvotes?.some((u) => u === user._id || u?._id === user._id);

  const handleUpvote = async () => {
    if (!user) return toast.error('Please log in to upvote');
    try {
      await toggleUpvote(report._id);
    } catch {
      toast.error('Failed to upvote');
    }
  };

  return (
    <article className="card overflow-hidden">
      {report.media?.imageUrl && (
        <img
          src={report.media.imageUrl}
          alt={report.title}
          className="h-40 w-full object-cover"
          loading="lazy"
        />
      )}
      <div className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/reports/${report._id}`} className="font-semibold hover:underline">
            {report.title}
          </Link>
          <span className={`badge ${STATUS_BADGE[report.status] || 'bg-slate-100 text-slate-700'}`}>
            {report.status}
          </span>
        </div>
        <p className="text-sm text-slate-600 line-clamp-2">{report.description}</p>
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-slate-500">{report.category}</span>
          <button
            onClick={handleUpvote}
            className={`btn-ghost gap-1.5 text-xs ${hasUpvoted ? 'text-brand-600 border-brand-500' : ''}`}
          >
            <span>▲</span>
            <span>{report.upvotes?.length || 0}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
