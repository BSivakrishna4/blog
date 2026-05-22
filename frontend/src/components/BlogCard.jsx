import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle } from 'react-icons/lu';

const BlogCard = ({ post }) => {
  const { id, title, thumbnail, created_at, author, category, likes, comments } = post;
  const formattedDate = new Date(created_at).toLocaleDateString();

  return (
    <div className="bg-white dark:bg-gray-800 glass rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300">
      {thumbnail && (
        <img
          src={thumbnail.startsWith('http') ? thumbnail : `${import.meta.env.VITE_API_URL}${thumbnail}`}
          alt={title}
          className="w-full h-48 object-cover"
        />
      )}
      <div className="p-4">
        <h2 className="text-xl font-semibold line-clamp-2">{title}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{category?.name} • {formattedDate}</p>
        <div className="flex items-center justify-between mt-3 text-gray-600 dark:text-gray-300">
          <span className="flex items-center"><Heart className="mr-1" />{likes}</span>
          <span className="flex items-center"><MessageCircle className="mr-1" />{comments}</span>
        </div>
        <Link
          to={`/posts/${id}`}
          className="block mt-4 text-primary-600 dark:text-primary-400 hover:underline"
        >Read more →</Link>
      </div>
    </div>
  );
};

export default BlogCard;
