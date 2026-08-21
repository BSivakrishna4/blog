import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Spinner from '../components/Spinner';

const StatCard = ({ label, value, color }) => (
  <div className={`glass rounded-lg p-6 shadow text-center border-t-4 ${color}`}>
    <p className="text-3xl font-bold">{value}</p>
    <p className="text-sm text-gray-500 mt-1">{label}</p>
  </div>
);

const AdminDashboard = () => {
  const { api, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== 'admin') { navigate('/'); return; }
    api.get('/admin/stats')
      .then(res => setStats(res.data.stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard label="Users" value={stats.users} color="border-blue-500" />
        <StatCard label="Posts" value={stats.posts} color="border-green-500" />
        <StatCard label="Comments" value={stats.comments} color="border-yellow-500" />
        <StatCard label="Likes" value={stats.likes} color="border-red-500" />
        <StatCard label="Categories" value={stats.categories} color="border-purple-500" />
      </div>
      <p className="mt-8 text-sm text-gray-500">
        To delete posts or comments as admin, visit the individual post pages.
      </p>
    </div>
  );
};

export default AdminDashboard;
