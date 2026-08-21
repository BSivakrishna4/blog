import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import { FaHeart, FaRegHeart, FaTrash, FaEdit } from 'react-icons/fa';

const PostDetail = () => {
  const { id } = useParams();
  const { api, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchPost = async () => {
    try {
      const { data } = await api.get(`/posts/${id}`);
      setPost(data.post);
      setComments(data.comments || []);
      setLiked(data.liked || false);
      setLikesCount(data.post.likes_count || 0);
    } catch {
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPost(); }, [id]);

  const handleLike = async () => {
    if (!user) return navigate('/login');
    const { data } = await api.post(`/posts/${id}/like`);
    setLiked(data.liked);
    setLikesCount(prev => data.liked ? prev + 1 : prev - 1);
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await api.post('/comments', { postId: id, content: comment });
      setComment('');
      fetchPost();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (cid) => {
    if (!window.confirm('Delete this comment?')) return;
    await api.delete(`/comments/${cid}`);
    setComments(prev => prev.filter(c => c.id !== cid));
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Delete this post?')) return;
    await api.delete(`/posts/${id}`);
    navigate('/');
  };

  if (loading) return <Spinner />;
  if (!post) return null;

  const isOwner = user && (user.id === post.author_id || user.role === 'admin');

  return (
    <div className="max-w-3xl mx-auto">
      {post.thumbnailUrl && (
        <img src={post.thumbnailUrl} alt={post.title} className="w-full h-64 object-cover rounded-lg mb-6" />
      )}
      <div className="glass rounded-lg p-6 shadow">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded">
              {post.category?.name || 'Uncategorized'}
            </span>
            <h1 className="text-3xl font-bold mt-2">{post.title}</h1>
            <p className="text-sm text-gray-500 mt-1">
              By {post.author?.name} · {new Date(post.created_at).toLocaleDateString()}
            </p>
          </div>
          {isOwner && (
            <div className="flex gap-2">
              <Link to={`/posts/${id}/edit`} className="text-primary-600 hover:text-primary-700"><FaEdit size={18} /></Link>
              <button onClick={handleDeletePost} className="text-red-500 hover:text-red-700"><FaTrash size={18} /></button>
            </div>
          )}
        </div>

        <div className="mt-6 prose max-w-none whitespace-pre-wrap text-gray-800 dark:text-gray-200">
          {post.content}
        </div>

        <div className="mt-6 flex items-center gap-2">
          <button onClick={handleLike} className="flex items-center gap-1 text-red-500 hover:scale-110 transition-transform">
            {liked ? <FaHeart /> : <FaRegHeart />}
            <span>{likesCount}</span>
          </button>
        </div>
      </div>

      {/* Comments */}
      <div className="mt-8 glass rounded-lg p-6 shadow">
        <h3 className="text-xl font-semibold mb-4">Comments ({comments.length})</h3>

        {user ? (
          <form onSubmit={handleComment} className="mb-6 flex gap-2">
            <input
              className="input flex-1"
              placeholder="Write a comment…"
              value={comment}
              onChange={e => setComment(e.target.value)}
            />
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? '…' : 'Post'}
            </button>
          </form>
        ) : (
          <p className="text-sm mb-4 text-gray-500">
            <Link to="/login" className="text-primary-600 hover:underline">Login</Link> to comment.
          </p>
        )}

        <div className="space-y-4">
          {comments.map(c => (
            <div key={c.id} className="border-b border-gray-200 dark:border-gray-700 pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-medium text-sm">{c.author?.name || c.username}</span>
                  <span className="text-xs text-gray-400 ml-2">{new Date(c.createdAt || c.created_at).toLocaleDateString()}</span>
                  <p className="text-sm mt-1">{c.content}</p>
                </div>
                {user && (user.id === c.author?.id || user.id === c.userId || user.role === 'admin') && (
                  <button onClick={() => handleDeleteComment(c.id)} className="text-red-400 hover:text-red-600 text-xs">
                    <FaTrash />
                  </button>
                )}
              </div>
            </div>
          ))}
          {comments.length === 0 && <p className="text-sm text-gray-400">No comments yet. Be the first!</p>}
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
