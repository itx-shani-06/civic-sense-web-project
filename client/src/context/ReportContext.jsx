import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { reportApi } from '../services/api.js';

const ReportContext = createContext(null);

export const ReportProvider = ({ children }) => {
  const [reports, setReports] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ status: '', category: '', sort: '' });

  const fetchReports = useCallback(async (params = filters) => {
    setLoading(true);
    try {
      const data = await reportApi.list({
        status: params.status || undefined,
        category: params.category || undefined,
        sort: params.sort || undefined,
      });
      setReports(data);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchLeaderboard = useCallback(async () => {
    const data = await reportApi.leaderboard(5);
    setLeaderboard(data);
  }, []);

  useEffect(() => {
    fetchReports(filters);
  }, [filters, fetchReports]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const addReport = (report) => {
    setReports((prev) => [report, ...prev]);
    fetchLeaderboard();
  };

  const toggleUpvote = async (id) => {
    const data = await reportApi.upvote(id);
    setReports((prev) =>
      prev.map((r) => (r._id === id ? { ...r, upvotes: data.upvotes } : r))
    );
    fetchLeaderboard();
    return data;
  };

  return (
    <ReportContext.Provider
      value={{
        reports,
        leaderboard,
        loading,
        filters,
        setFilters,
        fetchReports,
        fetchLeaderboard,
        addReport,
        toggleUpvote,
      }}
    >
      {children}
    </ReportContext.Provider>
  );
};

export const useReports = () => useContext(ReportContext);
