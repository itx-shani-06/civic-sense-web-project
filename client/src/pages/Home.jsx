import MapView from '../components/map/MapView.jsx';
import Leaderboard from '../components/leaderboard/Leaderboard.jsx';
import { useReports } from '../context/ReportContext.jsx';

export default function Home() {
  const { reports } = useReports();

  return (
    <div className="mx-auto grid max-w-7xl gap-6 p-4 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <div className="card overflow-hidden">
          <MapView reports={reports} className="h-[70vh]" />
        </div>
        <p className="text-sm text-slate-500">
          Click a marker to view details. Colors: red = Pending, amber = Verified,
          blue = In-Progress, green = Resolved.
        </p>
      </div>
      <Leaderboard />
    </div>
  );
}
