import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import MapView from '../map/MapView.jsx';
import { reportApi } from '../../services/api.js';
import { useReports } from '../../context/ReportContext.jsx';
import { CATEGORIES } from '../../utils/constants.js';

export default function ReportForm() {
  const navigate = useNavigate();
  const { addReport } = useReports();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Road',
  });
  const [picked, setPicked] = useState(null);
  const [image, setImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!picked) return toast.error('Click on the map to pick a location');

    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('description', form.description);
    fd.append('category', form.category);
    fd.append('longitude', picked.lng);
    fd.append('latitude', picked.lat);
    if (image) fd.append('image', image);

    setSubmitting(true);
    try {
      const created = await reportApi.create(fd);
      addReport(created);
      toast.success('Report submitted');
      navigate(`/reports/${created._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-6 md:grid-cols-2">
      <div className="card p-4 space-y-4">
        <h2 className="text-lg font-semibold">New Report</h2>
        <div>
          <label className="block text-sm font-medium mb-1">Title</label>
          <input name="title" required className="input" value={form.title} onChange={onChange} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <select name="category" className="input" value={form.category} onChange={onChange}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            name="description"
            rows="4"
            required
            className="input"
            value={form.description}
            onChange={onChange}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Photo</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files?.[0] || null)}
            className="block w-full text-sm"
          />
        </div>
        <div className="text-sm">
          {picked ? (
            <span className="text-emerald-700">
              Location: {picked.lat.toFixed(5)}, {picked.lng.toFixed(5)}
            </span>
          ) : (
            <span className="text-slate-500">Click on the map to pick a location</span>
          )}
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? 'Submitting…' : 'Submit Report'}
        </button>
      </div>
      <div>
        <MapView onPick={setPicked} picked={picked} className="h-[60vh]" />
      </div>
    </form>
  );
}
