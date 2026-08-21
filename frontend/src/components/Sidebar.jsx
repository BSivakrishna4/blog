import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaSearch } from 'react-icons/fa';

const Sidebar = ({ api }) => {
  const [categories, setCategories] = useState([]);
  const [recent, setRecent] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    // fetch categories
    api.get('/categories').then(res => setCategories(res.data)).catch(console.error);
    // fetch recent posts (first page limited)
    api.get('/posts?limit=5').then(res => setRecent(res.data.posts)).catch(console.error);
  }, [api]);

  const handleSearch = (e) => {
    e.preventDefault();
    // redirect to home with query param
    window.location.href = `/?search=${encodeURIComponent(search)}`;
  };

  return (
    <aside className="w-64 p-4 glass rounded-lg">
      <form onSubmit={handleSearch} className="flex mb-4">
        <input
          type="text"
          placeholder="Search…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 p-2 rounded-l bg-white dark:bg-gray-700 focus:outline-none"
        />
        <button type="submit" className="p-2 bg-primary-600 text-white rounded-r hover:bg-primary-700">
          <FaSearch />
        </button>
      </form>

      <section className="mb-6">
        <h3 className="font-semibold mb-2">Categories</h3>
        <ul className="space-y-1">
          {categories.map(cat => (
            <li key={cat.id}>
              <Link
                to={`/?category=${cat.slug}`}
                className="text-sm hover:underline"
              >
                {cat.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="font-semibold mb-2">Recent Posts</h3>
        <ul className="space-y-1">
          {recent.map(p => (
            <li key={p.id}>
              <Link
                to={`/posts/${p.id}`}
                className="text-sm hover:underline"
              >
                {p.title.length > 30 ? p.title.slice(0, 27) + '…' : p.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
};

export default Sidebar;
