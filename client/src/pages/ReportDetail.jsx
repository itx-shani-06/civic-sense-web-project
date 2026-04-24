import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { reportApi } from '../services/api.js';
import ProgressBar from '../components/common/ProgressBar.jsx';
import MapView from '../components/map/MapView.jsx';
import { SkeletonCard } from '../components/common/SkeletonLoader.jsx';
import { STATUS_BADGE } from '../utils/constants.js';
import { useAuth } from '../context/AuthContext.jsx';
import toast from 'react-hot-toast';

export default function ReportDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportApi
      .get(id)
      .then(setReport)
      .catch(() => toast.error('Failed to load report'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpvote = async () => {
    if (!user) return toast.error('Please log in');
    try {
      const data = await reportApi.upvote(id);
      setReport({ ...report, upvotes: data.upvotes });
    } catch {
      toast.error('Failed to upvote');
    }
  };

  if (loading) return <div className="mx-auto max-w-4xl p-4"><SkeletonCard /></div>;
  if (!report) return <div className="mx-auto max-w-4xl p-4">Not found</div>;

  const [lng, lat] = report.location?.coordinates || [];

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4">
      <div className="card p-4 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold">{report.title}</h1>
            <p className="text-sm text-slate-500">
              {report.category} · by {report.user?.name || 'Anonymous'}
            </p>
          </div>
          <span className={`badge ${STATUS_BADGE[report.status]}`}>{report.status}</span>
        </div>

        <ProgressBar status={report.status} />

        {report.media?.imageUrl && (
          <img src={report.media.imageUrl} alt={report.title} className="rounded-lg w-full max-h-96 object-cover" />
        )}

        <p className="whitespace-pre-wrap text-slate-700">{report.description}</p>

        <div className="flex items-center gap-3">
          <button onClick={handleUpvote} className="btn-primary">
            ▲ Upvote ({report.upvotes?.length || 0})
          </button>
          <span className="text-sm text-slate-500">
            Submitted {new Date(report.createdAt).toLocaleString()}
          </span>
        </div>
      </div>

      {typeof lng === 'number' && (
        <div className="card overflow-hidden">
          <MapView reports={[report]} center={[lat, lng]} zoom={15} className="h-[50vh]" />
        </div>
      )}
    </div>
  );
}
