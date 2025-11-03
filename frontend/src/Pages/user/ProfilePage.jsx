import { Card, Tag, Button } from "antd";
import Layout from "../../Components/Layout/Layout";
import { useAuth } from "../../hooks/useAuth";
import PropTypes from "prop-types";
import { GoArrowDown } from "react-icons/go";
import toast from "react-hot-toast";
import axios from "axios";
import { useState } from "react";
import { Spin } from "antd";

const ProfilePage = () => {
  const { auth } = useAuth();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [magzines, setMagzines] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [stories, setStories] = useState([]);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isPost, setIsPost] = useState(false);
  const [isMagzine, setIsMagzine] = useState(false);
  const [isBlog, setIsBlogs] = useState(false);
  const [isBookReviews, setIsBookReviews] = useState(false);
  const [isStory, setIsStory] = useState(false);
  const [isQuestion, setIsQuestion] = useState(false);
  const [isComments, setIsComments] = useState(false);
  const [isGeneral, setIsGenera] = useState(true);

  const fetchAllBlogs = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:5000/api/v1/blog/get-all-blogs/${page}`,
        { headers: { Authorization: `${auth.token}` } }
      );
      if (res) {
        setResults((prevResults) => [...prevResults, ...res.data.blogs]);

        if (res?.data?.blogs.length === 0) {
          setHasMore(false);
        }
        toast.success("Blogs Fetced");
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
      toast.error("Error in getting All Blogs");
    }
  };

  const fetchAllBookReviews = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:5000/api/v1/book/get-all-book-reviews/${page}`,
        { headers: { Authorization: `${auth.token}` } }
      );
      if (res) {
        setReviews((prevResults) => [...prevResults, ...res.data.bookReviews]);

        if (res?.data?.bookReviews.length === 0) {
          setHasMore(false);
        }
      }
      toast.success("Book Reviews");
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.log(error);
      toast.error("Error in fetching");
    }
  };

  const fetchAllMagzines = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:5000/api/v1/magzine/get-all-magzines/${page}`,
        { headers: { Authorization: `${auth.token}` } }
      );
      if (res) {
        setMagzines((prevResults) => [...prevResults, ...res.data.magzines]);

        if (res?.data?.magzines.length === 0) {
          setHasMore(false);
        }
      }
      toast.success("Magzines");
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.log(error);
      toast.error("Erorr in fetching");
    }
  };

  const fetchAllPosts = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:5000/api/v1/post/get-all-posts/${page}`,
        { headers: { Authorization: `${auth.token}` } }
      );
      if (res) {
        setPosts((prevResults) => [...prevResults, ...res.data.posts]);

        if (res?.data?.posts.length === 0) {
          setHasMore(false);
        }
      }
      toast.success("Magzines");
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  const fetchAllQuestions = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:5000/api/v1/question/get-questions`,
        { headers: { Authorization: `${auth.token}` } }
      );
      if (res) {
        setQuestions((prevResults) => [...prevResults, ...res.data.questions]);

        if (res?.data?.questions.length === 0) {
          setHasMore(false);
        }
      }
      toast.success("Magzines");
      setLoading(false);
    } catch (error) {
      console.log(error);
      toast.error("Error in Question");
      setLoading(false);
    }
  };

  const fetchAllStories = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:5000/api/v1/story/get-stories`,
        { headers: { Authorization: `${auth.token}` } }
      );
      if (res) {
        setStories((prevResults) => [...prevResults, ...res.data.stories]);

        if (res?.data?.stories.length === 0) {
          setHasMore(false);
        }
      }
      toast.success("Stories");
      setLoading(false);
    } catch (error) {
      console.log(error);
      toast.error("Error in fetching stories");
      setLoading(false);
    }
  };

  const fetchAllComments = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:5000/api/v1/auth/all-comments`,
        { headers: { Authorization: `${auth.token}` } }
      );
      if (res) {
        setComments((prevResults) => [...prevResults, ...res.data.comments]);

        if (res?.data?.comments.length === 0) {
          setHasMore(false);
        }
      }
      toast.success("Stories");
      setLoading(false);
    } catch (error) {
      console.log(error);
      toast.error("Error in comments");
      setLoading(false);
    }
  };

  const loadMoreBlogs = () => {
    setPage((prevPage) => prevPage + 1);
  };

  return (
    <Layout>
      <div className="w-full p-5">
        {/* User Information Section */}
        <div className="flex flex-col sm:flex-row items-center mb-3 sm:mb-0 py-2">
          <img
            src={auth.user.imageURL}
            alt={auth.user.name}
            className="w-20 sm:w-36 h-auto rounded-full ring-1 ring-cyan-900 mb-3 sm:mb-0 sm:mr-3"
          />
          <div>
            <h1 className="text-lg font-semibold inter">{auth.user.name}</h1>
            <p className="text-xs text-gray-500">
              Joined on{" "}
              {auth.user.createdAt
                ? new Date(auth.user.createdAt).toLocaleString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "Date not available"}
            </p>

            <Tag color="purple" className="my-1">
              Author
            </Tag>

            <p className="text-gray-700">
              Welcome to Newjaniye, a platform designed to enhance learning and
              discovery. Explore engaging content, connect with a community, and
              stay informed on the latest in education and knowledge sharing.
            </p>
          </div>
        </div>

        <hr className="mt-5 px-7 text-center flex items-center" />

        {/* Blog  */}
        <div className="w-full text-center mt-2 py-5">
          <div className="flex justify-start text-slate-800 pop overflow-x-auto whitespace-nowrap scroll-smooth space-x-4 px-4 sm:justify-center">
            <h3
              className="text-center cursor-pointer"
              onClick={() => {
                fetchAllBlogs();
                setIsBlogs(true);
                setIsGenera(false);
                setIsComments(false);
                setIsBookReviews(false);
                setIsMagzine(false);
                setIsQuestion(false);
                setIsStory(false);
                setIsPost(false);
              }}
            >
              &nbsp;Your Blogs&nbsp;|&nbsp;
            </h3>
            <h3
              className="cursor-pointer"
              onClick={() => {
                fetchAllPosts();
                setIsBlogs(false);
                setIsGenera(false);
                setIsComments(false);
                setIsBookReviews(false);
                setIsMagzine(false);
                setIsQuestion(false);
                setIsStory(false);
                setIsPost(true);
              }}
            >
              &nbsp;Your Posts&nbsp;|&nbsp;
            </h3>
            <h3
              className="cursor-pointer"
              onClick={() => {
                fetchAllMagzines();
                setIsGenera(false);
                setIsBlogs(false);
                setIsComments(false);
                setIsBookReviews(false);
                setIsMagzine(true);
                setIsQuestion(false);
                setIsStory(false);
                setIsPost(false);
              }}
            >
              &nbsp;Your Magazines&nbsp;|&nbsp;
            </h3>
            <h3
              className="cursor-pointer"
              onClick={() => {
                fetchAllQuestions();
                setIsGenera(false);
                setIsBlogs(false);
                setIsComments(false);
                setIsBookReviews(false);
                setIsMagzine(false);
                setIsQuestion(true);
                setIsStory(false);
                setIsPost(false);
              }}
            >
              &nbsp;Your Questions&nbsp;|&nbsp;
            </h3>
            <h3
              className="cursor-pointer"
              onClick={() => {
                fetchAllComments();
                setIsGenera(false);
                fetchAllQuestions();
                setIsBlogs(false);
                setIsComments(true);
                setIsBookReviews(false);
                setIsMagzine(false);
                setIsQuestion(true);
                setIsStory(false);
                setIsPost(false);
              }}
            >
              &nbsp;Your Comments&nbsp;|&nbsp;
            </h3>
            <h3
              className="cursor-pointer"
              onClick={() => {
                fetchAllStories();
                setIsGenera(false);
                setIsBlogs(false);
                setIsComments(false);
                setIsBookReviews(false);
                setIsMagzine(false);
                setIsQuestion(false);
                setIsStory(true);
                setIsPost(false);
              }}
            >
              &nbsp;Your Stories&nbsp;|&nbsp;
            </h3>
            <h3
              className="cursor-pointer"
              onClick={() => {
                fetchAllBookReviews();
                setIsGenera(false);
                setIsBlogs(false);
                setIsComments(false);
                setIsBookReviews(true);
                setIsMagzine(false);
                setIsQuestion(false);
                setIsStory(false);
                setIsPost(false);
              }}
            >
              &nbsp;Your Book Reviews&nbsp;|&nbsp;
            </h3>
          </div>
        </div>

        {/* Blog Feed */}

        <div className="grid grid-cols-1">
          {isBlog && (
            <>
              {loading ? (
                <>
                  <div className="text-center flex justify-center items-center h-screen">
                    <h1 className="pop text-2xl font-semibold flex justify-center items-center">
                      <Spin />
                    </h1>
                  </div>
                </>
              ) : (
                <>
                  {" "}
                  {results && results.length > 0 ? (
                    <>
                      {results.map((blog) => (
                        <FeedItem
                          key={blog._id}
                          title={blog.title}
                          summary={blog.summary}
                          content={blog.content}
                          author={blog.author}
                          imageUrl={blog.coverImageURL[0]}
                          onSeeMore={() =>
                            console.log(`See more for ${blog.title}`)
                          }
                          postedon={blog.createdAt}
                          editedon={blog.updatedAt}
                          isQuestion={false}
                        />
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
                        <h1 className="pop text-2xl font-semibold">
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
                  {/* Load More Button */}
                  {hasMore && (
                    <div className="text-center mt-5">
                      <Button
                        onClick={loadMoreBlogs}
                        type="primary"
                        icon={<GoArrowDown />}
                      >
                        Load More
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <></>
              )}
            </>
          )}
        </div>

        {/* BOOK REVIEWS Feed */}

        <div className="grid grid-cols-1 mt-2">
          {isBookReviews && (
            <>
              {loading ? (
                <>
                  <div className="text-center flex justify-center items-center h-screen">
                    <h1 className="pop text-2xl font-semibold flex justify-center items-center">
                      <Spin />
                    </h1>
                  </div>
                </>
              ) : (
                <>
                  {reviews && reviews.length > 0 ? (
                    <>
                      {reviews.map((review) => (
                        <FeedItem
                          key={review._id}
                          title={review.title}
                          summary={review.summary}
                          content={review.content}
                          author={review.author}
                          imageUrl={review.bookImagesURL[0]}
                          onSeeMore={() =>
                            console.log(`See more for ${review.title}`)
                          }
                          postedon={review.createdAt}
                          editedon={review.updatedAt}
                          isQuestion={false}
                        />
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
                        <h1 className="pop text-2xl font-semibold">
                          No Book Reviews Uploaded Yet!
                        </h1>
                        <p className="underline text-blue-500 text-sm">
                          Upload Now
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}

              {reviews && reviews.length > 0 ? (
                <>
                  {" "}
                  {/* Load More Button */}
                  {hasMore && (
                    <div className="text-center mt-5">
                      <Button
                        onClick={loadMoreBlogs}
                        type="primary"
                        icon={<GoArrowDown />}
                      >
                        Load More
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <></>
              )}
            </>
          )}
        </div>

        {/* MAGZINES FEED  */}
        <div className="grid grid-cols-1 mt-2">
          {isMagzine && (
            <>
              {loading ? (
                <>
                  <div className="text-center flex justify-center items-center h-screen">
                    <h1 className="pop text-2xl font-semibold flex justify-center items-center">
                      <Spin />
                    </h1>
                  </div>
                </>
              ) : (
                <>
                  {magzines && magzines.length > 0 ? (
                    <>
                      {magzines.map((magzine) => (
                        <FeedItem
                          key={magzine._id}
                          title={magzine.title}
                          summary={magzine.summary}
                          content={magzine.content}
                          author={magzine.author}
                          imageUrl={magzine.coverImageURL[0]}
                          onSeeMore={() =>
                            console.log(`See more for ${magzine.title}`)
                          }
                          postedon={magzine.createdAt}
                          editedon={magzine.updatedAt}
                          isQuestion={false}
                        />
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
                        <h1 className="pop text-2xl font-semibold">
                          No Magzines Uploaded Yet!
                        </h1>
                        <p className="underline text-blue-500 text-sm">
                          Upload Now
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}

              {magzines && magzines.length > 0 ? (
                <>
                  {" "}
                  {/* Load More Button */}
                  {hasMore && (
                    <div className="text-center mt-5">
                      <Button
                        onClick={loadMoreBlogs}
                        type="primary"
                        icon={<GoArrowDown />}
                      >
                        Load More
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <></>
              )}
            </>
          )}
        </div>

        {/* POSTS FEED  */}
        <div className="grid grid-cols-1 mt-2">
          {isPost && (
            <>
              {loading ? (
                <>
                  <div className="text-center flex justify-center items-center h-screen">
                    <h1 className="pop text-2xl font-semibold flex justify-center items-center">
                      <Spin />
                    </h1>
                  </div>
                </>
              ) : (
                <>
                  {posts && posts.length > 0 ? (
                    <>
                      {posts.map((post) => (
                        <FeedItem
                          key={post._id}
                          title={post.content}
                          content={post.content}
                          imageUrl={post.imageURL ? post.imageURL[0] : ""}
                          videoUrl={post.videoURL ? post.videoURL[0] : ""}
                          tags={post.tags}
                          author={post.user}
                          postedon={post.createdAt}
                          onSeeMore={() =>
                            console.log(`See more for post ID: ${post._id}`)
                          }
                        />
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
                        <h1 className="pop text-2xl font-semibold">
                          No Magzines Uploaded Yet!
                        </h1>
                        <p className="underline text-blue-500 text-sm">
                          Upload Now
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}

              {magzines && magzines.length > 0 ? (
                <>
                  {" "}
                  {/* Load More Button */}
                  {hasMore && (
                    <div className="text-center mt-5">
                      <Button
                        onClick={loadMoreBlogs}
                        type="primary"
                        icon={<GoArrowDown />}
                      >
                        Load More
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <></>
              )}
            </>
          )}
        </div>

        {/* QUESTION FEED */}

        <div className="grid grid-cols-1 mt-2">
          {isQuestion && (
            <>
              {loading ? (
                <>
                  <div className="text-center flex justify-center items-center h-screen">
                    <h1 className="pop text-2xl font-semibold flex justify-center items-center">
                      <Spin />
                    </h1>
                  </div>
                </>
              ) : (
                <>
                  {questions && questions.length > 0 ? (
                    <>
                      {questions.map((question) => (
                        <FeedItem
                          key={question._id}
                          author={question.user}
                          title={question.question}
                          summary={question.tags} // Pass tags array directly
                          content={
                            question.answers?.[0]?.content || "No answers yet."
                          }
                          onSeeMore={() =>
                            console.log(
                              `See more for question: ${question.question}`
                            )
                          }
                          isQuestion={true} // Indicate this is a question
                          postedon={question.createdAt}
                          editedon={question.updatedAt}
                        />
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
                        <h1 className="pop text-2xl font-semibold">
                          The One Who Ask More Will Learn More
                        </h1>
                        <p className="underline text-blue-500 text-sm">
                          Ask Now
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>

        {/* STORIES FEED  */}
        <div className="grid grid-cols-1 mt-2">
          {isStory && (
            <>
              {loading ? (
                <>
                  <div className="text-center flex justify-center items-center h-screen">
                    <h1 className="pop text-2xl font-semibold flex justify-center items-center">
                      <Spin />
                    </h1>
                  </div>
                </>
              ) : (
                <>
                  {stories && stories.length > 0 ? (
                    <>
                      {stories.map((story) => (
                        <FeedItem
                          key={story._id}
                          title={story.title}
                          summary={story.summary}
                          content={story.content}
                          author={story.author}
                          imageUrl={story.imageURL}
                          onSeeMore={() =>
                            console.log(`See more for story: ${story.title}`)
                          }
                          postedon={story.publishAt}
                        />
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
                        <h1 className="pop text-2xl font-semibold">
                          No Magzines Uploaded Yet!
                        </h1>
                        <p className="underline text-blue-500 text-sm">
                          Upload Now
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}

              {stories && stories.length > 0 ? (
                <>
                  {/* Load More Button */}
                  {hasMore && (
                    <div className="text-center mt-5">
                      <Button
                        onClick={loadMoreBlogs}
                        type="primary"
                        icon={<GoArrowDown />}
                      >
                        Load More
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <></>
              )}
            </>
          )}
        </div>

        {/* ALL COMMENTS */}
        <div className="grid grid-cols-1 mt-2">
          {isComments && (
            <>
              {loading ? (
                <>
                  <div className="text-center flex justify-center items-center h-screen">
                    <h1 className="pop text-2xl font-semibold flex justify-center items-center">
                      <Spin />
                    </h1>
                  </div>
                </>
              ) : (
                <>
                  {comments && comments.length > 0 ? (
                    <>
                      {comments.map((cmnt) => (
                        <FeedItem
                          key={cmnt._id}
                          author={{
                            name: cmnt.user.name,
                            imageURL: cmnt.user.imageURL,
                          }}
                          title={cmnt.content}
                          summary={
                            cmnt.replies.length > 0
                              ? `${cmnt.replies.length} Replies`
                              : "No replies yet."
                          }
                          content={
                            cmnt.replies.length > 0
                              ? cmnt.replies[0].content
                              : "No replies yet."
                          }
                          onSeeMore={() =>
                            console.log(`See more for comment: ${cmnt.content}`)
                          }
                          isQuestion={false}
                          postedon={new Date(cmnt.createdAt).toLocaleString()}
                          editedon={
                            cmnt.updatedAt
                              ? new Date(cmnt.updatedAt).toLocaleString()
                              : null
                          }
                        />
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
                        <h1 className="pop text-2xl font-semibold">
                          No Comments!
                        </h1>
                        <p className="underline text-blue-500 text-sm">
                          Explore the world
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>

        <div className="grid grid-cols-1 mt-2">
          {isGeneral && (
            <>
              <>
                <div className="text-center flex justify-center items-center h-60 sm:h-30">
                  <h1 className="pop text-2xl font-semibold flex justify-center items-center inter text-gray-800">
                    Explore Your Profile !
                  </h1>
                </div>
              </>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
};

const FeedItem = ({
  title,
  summary,
  content,
  imageUrl,
  videoUrl,
  tags,
  onSeeMore,
  author,
  postedon,
}) => {
  const displayName = author?.name || "Unknown User";
  const displayImage =
    author?.imageURL ||
    "https://cdn-icons-png.flaticon.com/512/1077/1077114.png";

  return (
    <div className="container mx-auto my-4 px-4">
      <Card
        hoverable
        className="shadow-lg rounded-lg"
        cover={
          imageUrl ? (
            <img
              alt={title}
              src={imageUrl}
              className="object-cover w-full h-96 rounded-lg"
              style={{ backgroundAttachment: "fixed", backgroundSize: "cover" }}
            />
          ) : null
        }
      >
        {videoUrl ? (
          <video
            src={`${videoUrl}`}
            controls
            className="w-full h-96 rounded-lg"
            style={{ backgroundAttachment: "fixed", backgroundSize: "cover" }}
          />
        ) : null}
        <div className="flex flex-col sm:flex-row items-center justify-between my-5">
          <div className="flex items-center mb-3 sm:mb-0">
            <img
              src={displayImage}
              alt={displayName}
              className="w-12 h-12 rounded-full ring-1 ring-cyan-900 mr-3"
            />
            <div>
              <h1 className="text-lg font-semibold">{displayName}</h1>
              <p className="text-xs text-gray-500">
                Posted on{" "}
                {new Date(postedon).toLocaleString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              <Tag color="purple" className="mt-1">
                {author ? "Author" : "User"}
              </Tag>
            </div>
          </div>
        </div>
        <h2 className="text-xl text-gray-700 font-bold">{title}:</h2>
        <p className="text-black-600 mt-2">
          {Array.isArray(summary) ? summary.join(" ") : summary}
        </p>
        <p className="text-gray-500 mt-2 line-clamp-3">
          {content.slice(0, 300)}...
        </p>
        {tags && tags.length > 0 && (
          <div className="mt-2">
            {tags.map((tag, index) => (
              <Tag key={index} color="blue" className="mr-2">
                #{tag}
              </Tag>
            ))}
          </div>
        )}
        <div className="w-full">
          <button className="button-17 mt-5" role="button" onClick={onSeeMore}>
            See More <GoArrowDown />
          </button>
        </div>
      </Card>
    </div>
  );
};

FeedItem.defaultProps = {
  imageUrl: "",
  videoUrl: "",
  tags: [],
};

FeedItem.propTypes = {
  title: PropTypes.string.isRequired,
  summary: PropTypes.string,
  content: PropTypes.string.isRequired,
  imageUrl: PropTypes.string,
  videoUrl: PropTypes.string.isRequired,
  tags: PropTypes.array,
  onSeeMore: PropTypes.func.isRequired,
  author: PropTypes.shape({
    name: PropTypes.string,
    imageURL: PropTypes.string,
  }),
  postedon: PropTypes.string.isRequired,
};

export default ProfilePage;
