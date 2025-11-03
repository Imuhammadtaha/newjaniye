import Layout from "../../Components/Layout/Layout";
import UserMenu from "../../Components/Layout/UserMenu";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { Button, Card, Spin, Tag } from "antd";
import { useAuth } from "../../hooks/useAuth";
import toast from "react-hot-toast";
import { GoArrowDown } from "react-icons/go";

import { useNavigate } from "react-router-dom";

const ManageStories = () => {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);

  const [slug, setSlug] = useState("");

  // ! LOAD MORE stories

  const loadMorestories = () => {
    setPage((prevPage) => prevPage + 1);
  };

  // ! FETCH ALL stories

  useEffect(() => {
    const fetchAllstories = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `http://localhost:5000/api/v1/story/get-stories/${page}`,
          { headers: { Authorization: `${auth.token}` } }
        );
        if (res) {
          // Filter out duplicates by checking the _id
          const newstories = res.data.stories.filter(
            (newBlog) =>
              !resultsRef.current.some(
                (existingBlog) => existingBlog._id === newBlog._id
              )
          );

          setResults((prevResults) => [...prevResults, ...newstories]);
          resultsRef.current = [...resultsRef.current, ...newstories];

          if (newstories.length === 0) {
            setHasMore(false);
          }
          toast.success("stories Fetched");
        }
      } catch (error) {
        console.log(error);
        toast.error("Error in getting All stories");
      } finally {
        setLoading(false);
      }
    };

    fetchAllstories();
  }, [auth.token, page]);

  const resultsRef = useRef(results);

  //! FETCH ALL stories

  useEffect(() => {
    resultsRef.current = results;
  }, [results]);

  return (
    <Layout>
      <div className="w-full flex">
        <div className="w-1/4">
          <UserMenu />
        </div>
        <div className="w-3/4 max-h-[calc(100vh)] overflow-y-auto">
          {/* Blog Feed */}

          <div className="grid grid-cols-1">
            {loading ? (
              <>
                <div className="text-center flex justify-center items-center h-screen">
                  <h1 className="inter text-2xl font-semibold flex justify-center items-center">
                    <Spin />
                  </h1>
                </div>
              </>
            ) : (
              <>
                {results && results.length > 0 ? (
                  <>
                    {results.map((blog) => (
                      <>
                        <Card
                          hoverable
                          className="shadow-lg rounded-lg m-5"
                          cover={
                            blog?.imageURL ? (
                              <img
                                alt={blog.title}
                                src={blog.imageURL}
                                className="object-cover w-full h-96 rounded-lg"
                                style={{
                                  backgroundAttachment: "fixed",
                                  backgroundSize: "cover",
                                }}
                              />
                            ) : null
                          }
                        >
                          {blog.videoUrl ? (
                            <video
                              src={`${blog.videoUrl}`}
                              controls
                              className="w-full h-96 rounded-lg"
                              style={{
                                backgroundAttachment: "fixed",
                                backgroundSize: "cover",
                              }}
                            />
                          ) : null}
                          <div className="flex flex-col sm:flex-row items-center justify-between my-5">
                            <div className="flex items-center mb-3 sm:mb-0">
                              <img
                                src={blog.author.imageURL}
                                alt={blog.displayName}
                                className="w-12 h-12 rounded-full ring-1 ring-cyan-900 mr-3"
                              />
                              <div>
                                <h1 className="text-lg font-semibold">
                                  {blog.author.name}
                                </h1>
                                <p className="text-xs text-gray-500">
                                  Posted on{" "}
                                  {new Date(blog.createdAt).toLocaleString(
                                    "en-US",
                                    {
                                      year: "numeric",
                                      month: "long",
                                      day: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    }
                                  )}
                                </p>
                                <Tag color="purple" className="mt-1">
                                  {blog.author ? "Author" : "User"}
                                </Tag>
                              </div>
                            </div>
                          </div>
                          <h2 className="text-xl text-gray-700 font-bold">
                            {blog.title}:
                          </h2>
                          <p className="text-black-600 mt-2">
                            {Array.isArray(blog.summary)
                              ? blog.summary.join(" ")
                              : blog.summary}
                          </p>
                          <p className="text-gray-500 mt-2 line-clamp-3">
                            {blog.content.slice(0, 300)}...
                          </p>
                          {blog.tags && blog.tags.length > 0 && (
                            <div className="mt-2">
                              {blog.tags.map((tag, index) => (
                                <Tag key={index} color="blue" className="mr-2">
                                  #{tag}
                                </Tag>
                              ))}
                            </div>
                          )}
                          <div className="w-full">
                            <button
                              className="button-17 mt-5"
                              role="button"
                              onClick={() => {
                                setSlug(blog.slug);
                                {
                                  slug && slug.length > 0 ? (
                                    navigate(
                                      `/profile/user/create/edit-story/?slug=${slug}`
                                    )
                                  ) : (
                                    <>
                                      <div className="flex items-center justify-center min-h-screen"></div>
                                    </>
                                  );
                                }
                              }}
                            >
                              Edit
                            </button>
                          </div>
                        </Card>
                      </>
                    ))}
                  </>
                ) : (
                  <div className="text-center flex justify-center items-center h-60 bg-gray-200">
                    <div className="block items-center justify-center text-center">
                      <img
                        src="/images/dp.svg"
                        alt="No Blogs"
                        className="h-10 w-10 mx-auto mb-2"
                      />
                      <h1 className="inter text-2xl font-semibold">
                        No Blogs Created Yet!
                      </h1>
                      <p className="underline text-blue-500 text-sm">
                        Create Now
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}

            {results && results.length > 0 ? (
              <>
                {hasMore && (
                  <div className="text-center mt-5">
                    <Button
                      type="primary"
                      icon={<GoArrowDown />}
                      onClick={loadMorestories}
                    >
                      Load More
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <></>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ManageStories;
