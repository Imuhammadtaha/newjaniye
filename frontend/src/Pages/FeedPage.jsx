import { useEffect, useState } from "react";
import Layout from "../Components/Layout/Layout";
import axios from "axios";
import toast from "react-hot-toast";
import { Card, Tag } from "antd";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { RiEdit2Fill } from "react-icons/ri";
import { GoArrowDown } from "react-icons/go";
import { useDispatch } from "react-redux";
import { setAuth } from "../redux/authSlice";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Link } from "react-router-dom";

// FeedItem Component to display each content item
const FeedItem = ({
  id, // Add id prop
  title,
  summary,
  content,
  imageUrl,
  author,
  postedon,
  editedon,
  user,
  isQuestion = false,
  slug,
  contentType,
}) => {
  const displayName = author?.name || user?.name || "Unknown User";
  const displayImage =
    author?.imageURL ||
    user?.imageURL ||
    "https://cdn-icons-png.flaticon.com/512/1077/1077114.png";
  const roleLabel = author ? "Author" : user ? "User" : "Unknown";

  const processedSummary = Array.isArray(summary)
    ? summary.map((tag) => `#${tag}`).join(" ")
    : summary;

  return (
    <div className="container mx-auto my-4 px-4">
      <Card
        hoverable
        cover={
          imageUrl && (
            <img
              alt={title}
              src={imageUrl}
              className="object-cover w-full h-96 rounded-lg"
              style={{ backgroundAttachment: "fixed", backgroundSize: "cover" }}
            />
          )
        }
        className="shadow-lg rounded-lg"
      >
        <Link to={`/content-detail?${contentType}=true&slug=${slug}`}>
          <div className="flex flex-col sm:flex-row items-center justify-between my-5">
            <div className="flex items-center mb-3 sm:mb-0">
              <img
                src={displayImage}
                alt={displayName}
                className="w-12 h-12 rounded-full ring-1 ring-cyan-900 mr-3"
              />
              <div>
                <h1 className="text-lg font-semibold inter">{displayName}</h1>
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
                  {roleLabel}
                </Tag>
              </div>
            </div>

            {editedon && (
              <div className="flex items-center text-sm text-gray-500">
                <RiEdit2Fill className="mr-2" />
                <span>
                  Edited on:{" "}
                  {new Date(editedon).toLocaleString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>
            )}
          </div>
        </Link>

        <h2 className="text-xl text-gray-700 font-bold sand">{title}:</h2>
        {isQuestion ? (
          <p className="text-blue-600 mt-2 sand">{processedSummary}</p>
        ) : (
          <p className="text-black-600 mt-2 sand">{processedSummary}</p>
        )}

        <p className="text-gray-500 mt-2 line-clamp-3 sand">
          {content?.blocks
            ? content.blocks
                .filter(
                  (block) =>
                    block.type === "paragraph" || block.type === "header"
                )
                .map((block) => block.data.text)
                .join(" ")
                .slice(0, 300)
            : ""}
          ...
        </p>

        <div className="w-full">
          {isQuestion ? (
            <>
              <Link to={`/query-detail?id=${id}`}>
                <button className="button-17 mt-5" role="button">
                  {isQuestion ? "See Answers" : "See More"} <GoArrowDown />
                </button>
              </Link>
            </>
          ) : (
            <>
              <Link to={`/content-detail?type=${contentType}&slug=${slug}`}>
                <button className="button-17 mt-5" role="button">
                  {isQuestion ? "See Answers" : "See More"} <GoArrowDown />
                </button>
              </Link>
            </>
          )}
        </div>
      </Card>
    </div>
  );
};

FeedItem.defaultProps = {
  imageUrl: "",
};
FeedItem.propTypes = {
  id: PropTypes.string.isRequired,
  isQuestion: PropTypes.bool.isRequired,
  postedon: PropTypes.string.isRequired,
  editedon: PropTypes.string.isRequired,
  user: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  author: PropTypes.string.isRequired,
  summary: PropTypes.string.isRequired,
  content: PropTypes.string.isRequired,
  imageUrl: PropTypes.string,
  slug: PropTypes.string.isRequired,
  contentType: PropTypes.string.isRequired,
  onSeeMore: PropTypes.func.isRequired, // Function type
};

// Main FeedPage Component
const FeedPage = () => {
  const { auth } = useAuth();
  const navigatge = useNavigate();

  const [results, setResults] = useState({
    blogs: [],
    questions: [],
    stories: [],
    bookReviews: [],
    magazines: [],
  });

  const dispatch = useDispatch();
  const location = useLocation();
  useEffect(() => {
    const fetchAllContent = async () => {
      try {
        const headers = auth.token
          ? { Authorization: `Bearer ${auth.token}` }
          : {};

        const res = await axios.get(
          `http://localhost:5000/api/v1/content/get-content`,
          {
            headers,
          }
        );

        if (res) {
          setResults(res?.data?.results);
          toast.success("Content Fetched Successfully");
        }
      } catch (error) {
        console.log(error);
        toast.error("Failed to fetch content");
      }
    };

    fetchAllContent();
  }, [auth.token]);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const token = queryParams.get("token");
    const user = queryParams.get("user");

    if (token && user) {
      const parsedUser = JSON.parse(decodeURIComponent(user));

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(parsedUser));

      dispatch(setAuth({ token, user: parsedUser }));

      navigatge("/");
    }
  }, [location, dispatch, navigatge]);
  return (
    <Layout>
      <motion.div className="w-full bg-gray-100">
        <div className="container mx-auto px-2 py-2">
          <h1 className="text-3xl font-bold text-center mb-8 cursive">
            {/* Something New */}
          </h1>

          {/* Blogs Section */}
          <div className="grid grid-cols-1">
            {results.blogs.map((blog) => (
              <FeedItem
                key={blog._id}
                title={blog.title}
                summary={blog.summary}
                content={blog.content}
                author={blog.author}
                imageUrl={blog.coverImageURL[0]}
                onSeeMore={() => console.log(`See more for ${blog.title}`)}
                postedon={blog.createdAt}
                editedon={blog.updatedAt}
                isQuestion={false}
                slug={blog.slug}
                contentType="blog"
              />
            ))}
          </div>

          {/* Questions Section */}
          <h2 className="text-2xl font-semibold mb-4 mt-8 pop">Top Queries</h2>
          <div className="grid grid-cols-1">
            {results.questions.map((question) => (
              <FeedItem
                key={question._id}
                id={question._id} // Pass id
                user={question.user}
                title={question.question}
                summary={question.tags}
                content={question.answers?.[0]?.content || "No answers yet."}
                isQuestion={true}
                postedon={question.createdAt}
                editedon={question.updatedAt}
                slug={question.slug}
                contentType="question"
              />
            ))}
          </div>

          {/* Stories Section */}
          <div className="grid grid-cols-1">
            {results.stories.map((story) => (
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
                slug={story.slug} // Pass the slug
                contentType="story" // Pass the contentType
              />
            ))}
          </div>

          {/* Book Reviews Section */}

          <div className="grid grid-cols-1 ">
            {results.bookReviews.map((review) => (
              <FeedItem
                key={review._id}
                title={review.bookName}
                summary={review.summary}
                content={review.content}
                author={review.author}
                imageUrl={review.bookImagesURL}
                onSeeMore={() =>
                  console.log(`See more for book review: ${review.bookName}`)
                }
                postedon={review.createdAt}
                editedon={review.updatedAt}
                slug={review.slug}
                contentType="bookreview"
              />
            ))}
          </div>

          {/* Magazines Section */}

          <div className="grid grid-cols-1 ">
            {results.magazines.map((magazine) => (
              <FeedItem
                key={magazine._id}
                title={magazine.title}
                summary={magazine.summary}
                author={magazine.author}
                content={magazine.content}
                imageUrl={magazine.coverImageURL}
                onSeeMore={() =>
                  console.log(`See more for magazine: ${magazine.title}`)
                }
                postedon={magazine.createdAt}
                editedon={magazine.updatedAt}
                slug={magazine.slug}
                contentType="magzine"
              />
            ))}
          </div>
        </div>
      </motion.div>
    </Layout>
  );
};

export default FeedPage;
