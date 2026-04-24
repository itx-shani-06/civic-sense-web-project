import ReportList from '../components/reports/ReportList.jsx';
import Leaderboard from '../components/leaderboard/Leaderboard.jsx';

export default function Reports() {
  return (
    <div className="mx-auto grid max-w-7xl gap-6 p-4 lg:grid-cols-[1fr_320px]">
      <ReportList />
      <Leaderboard />
    </div>
  );
}
