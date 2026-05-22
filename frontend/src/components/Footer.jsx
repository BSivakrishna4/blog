import React from 'react';
import { FaGithub, FaLinkedin, FaTwitter } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-gray-800 glass py-6 mt-8">
      <div className="container mx-auto text-center space-y-4">
        <p className="text-sm">© {new Date().getFullYear()} BlogSphere. All rights reserved.</p>
        <div className="flex justify-center space-x-4 text-primary-600">
          <a href="https://github.com/yourusername/BlogSphere" target="_blank" rel="noopener noreferrer"><FaGithub size={24} /></a>
          <a href="https://linkedin.com/in/yourprofile" target="_blank" rel="noopener noreferrer"><FaLinkedin size={24} /></a>
          <a href="https://twitter.com/yourhandle" target="_blank" rel="noopener noreferrer"><FaTwitter size={24} /></a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
