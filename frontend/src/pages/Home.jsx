import React, { useEffect, useState, useContext } from "react";
import BlogCard from "../components/BlogCard";
import Sidebar from "../components/Sidebar";
import { AuthContext } from "../context/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import Spinner from "../components/Spinner";

const Home = () => {
  const { api } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(9);

  const location = useLocation();
  const navigate = useNavigate();

  // Extract query parameters for search / category
  const query = new URLSearchParams(location.search);
  const search = query.get("search") || "";
  const category = query.get("category") || "";

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit,
        ...(search && { search }),
        ...(category && { category })
      };
      const { data } = await api.get("/posts", { params });
      setPosts(data.posts);
      setTotal(data.pagination?.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, location.search]);

  const totalPages = Math.ceil(total / limit);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <Sidebar api={api} />
      <section className="flex-1">
        {/* Hero */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-lg p-8 mb-6 glass">
          <h1 className="text-4xl font-bold mb-2">Welcome to BlogSphere</h1>
          <p className="text-lg">Your premium space to share ideas, connect, and explore.</p>
        </div>

        {/* Posts Grid */}
        {loading ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {posts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        )}

        {/* Pagination */}
        <div className="flex justify-center items-center mt-8 space-x-2">
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1}
            className="px-3 py-1 bg-primary-600 text-white rounded disabled:opacity-50"
          >
            Prev
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages}
            className="px-3 py-1 bg-primary-600 text-white rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </section>
    </div>
  );
};

export default Home;
