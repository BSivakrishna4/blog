import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Spinner from '../components/Spinner';

const EditPost = () => {
  const { id } = useParams();
  const { api } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', content: '', categoryId: '' });
  const [thumbnail, setThumbnail] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get(`/posts/${id}`), api.get('/categories')]).then(([postRes, catRes]) => {
      const p = postRes.data.post;
      setForm({ title: p.title, content: p.content, categoryId: p.category_id || '' });
      setCategories(catRes.data);
      setLoading(false);
    }).catch(() => navigate('/'));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('content', form.content);
      if (form.categoryId) fd.append('categoryId', form.categoryId);
      if (thumbnail) fd.append('thumbnail', thumbnail);
      await api.put(`/posts/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate(`/posts/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update post');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="max-w-2xl mx-auto glass p-8 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6">Edit Post</h2>
      {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-4 text-sm">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Title</label>
          <input className="input" value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })} required />
        </div>
        <div>
          <label className="block text-sm mb-1">Category</label>
          <select className="input" value={form.categoryId}
            onChange={e => setForm({ ...form, categoryId: e.target.value })}>
            <option value="">-- Select category --</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm mb-1">New Thumbnail (optional)</label>
          <input type="file" accept="image/*" onChange={e => setThumbnail(e.target.files[0])}
            className="block w-full text-sm" />
        </div>
        <div>
          <label className="block text-sm mb-1">Content</label>
          <textarea className="input min-h-[200px]" value={form.content}
            onChange={e => setForm({ ...form, content: e.target.value })} required />
        </div>
        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
};

export default EditPost;
