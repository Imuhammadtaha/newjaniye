import toast from "react-hot-toast";
import Layout from "../Components/Layout/Layout";
import axios from "axios";
import { useEffect, useState } from "react";

const BlogDetails = () => {
  const [blog, setBlog] = useState({});
  const [loading, setLoading] = useState(false);

  const getSingleBlog = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        "http://localhost:5000/api/v1/blog/get-blog/The-Future-of-Artificial-Intelligence"
      );
      if (res) {
        setLoading(false);
        toast.success("Single Fetched Successfully");
        setBlog(res?.data?.blog);
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
      toast.error("Error occurered");
    }
  };

  useEffect(() => {
    getSingleBlog();
  }, []);

  return (
    <Layout>
      {loading ? (
        <>
          <div>LOADING....</div>
        </>
      ) : (
        <>
          {" "}
          <div className="container mx-auto px-4 py-8 pop">
            {/* Blog Cover Image */}
            {blog.coverImageURL && blog.coverImageURL.length > 0 && (
              <div
                className="w-full min-h-screen bg-cover bg-center mb-8"
                style={{ backgroundImage: `url(${blog.coverImageURL[0]})` }}
              ></div>
            )}

            {/* Blog Title */}
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {blog.title}
            </h1>

            {/* Blog Meta Info */}
            <div className="flex items-center space-x-4 text-gray-500 mb-6">
              <span>By: {blog.author}</span>
              <span>•</span>
              <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
              <span>•</span>
              <span>{blog.readTime} min read</span>
              <span>•</span>
              <span>{blog.views} views</span>
            </div>

            {/* Blog Content */}
            <div className="prose lg:prose-xl max-w-none text-gray-800 mb-8">
              {blog.content ? (
                blog.content.split("\n\n").map((paragraph, index) => (
                  <p key={index} className="mb-6">
                    {paragraph}
                  </p>
                ))
              ) : (
                <p>No content available.</p>
              )}
            </div>

            {/* Blog Tags */}
            <div className="flex flex-wrap mb-8">
              {blog.tags &&
                blog.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-block bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full mr-2 mb-2"
                  >
                    {tag}
                  </span>
                ))}
            </div>

            {/* Blog Likes and Dislikes */}
            <div className="flex items-center space-x-6 mb-6">
              <div className="flex items-center text-gray-600 cursor-pointer">
                <span className="mr-1">👍</span> <span>{blog.upVotes}</span>
              </div>
              <div className="flex items-center text-gray-600 cursor-pointer">
                <span className="mr-1">👎</span> <span>{blog.downVotes}</span>
              </div>
            </div>

            {/* Comments */}
            <div className="bg-gray-100 p-4 rounded-lg shadow-md">
              <h2 className="text-2xl font-bold text-gray-700 mb-4">
                Comments
              </h2>
              {/* Comments Section (Placeholder, replace with actual comments rendering) */}
              <p className="text-gray-600">No comments yet.</p>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
};

export default BlogDetails;
