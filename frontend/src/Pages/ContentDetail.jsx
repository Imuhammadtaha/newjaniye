import Layout from "../Components/Layout/Layout";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
// import { FaFacebook } from "react-icons/fa";
// import { FaXTwitter } from "react-icons/fa6";
// import { IoIosMail } from "react-icons/io";
// import { IoShareSocialOutline } from "react-icons/io5";
import { useLocation } from "react-router-dom";
import SyntaxHighlighter from "react-syntax-highlighter";
import { docco } from "react-syntax-highlighter/dist/esm/styles/hljs";
// import { TiClipboard } from "react-icons/ti";
import axios from "axios";

const ContentDetail = () => {
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const slug = query.get("slug");
  const type = query.get("type");
  const [article, setArticle] = useState({});
  // const [color, setColor] = useState("text-gray-500");

  useEffect(() => {
    const fetchContent = async () => {
      try {
        let endpoint;
        switch (type) {
          case "blog":
            endpoint = `http://localhost:5000/api/v1/blog/get-blog/${slug}`;
            break;
          case "story":
            endpoint = `http://localhost:5000/api/v1/story/get-story/${slug}`;
            break;
          case "magzine":
            endpoint = `http://localhost:5000/api/v1/magzine/single-magzine/${slug}`;
            break;
          case "bookreview":
            endpoint = `http://localhost:5000/api/v1/book/get-single-book-review/${slug}`;
            break;
          default:
            toast.error("Invalid content type.");
            return;
        }

        const res = await axios.get(endpoint);
        if (res.status === 200) {
          setArticle(res.data[type]);
        } else {
          toast.error("Failed to fetch content");
        }
      } catch (error) {
        console.error(error);
        toast.error(error.response?.data?.message || "Error fetching content");
      }
    };
    fetchContent();
  }, [slug, type]);

  const renderContent = () => {
    // Handle if content is missing
    if (!article.content || !article.summary) {
      return <p>No content available</p>;
    }

    try {
      // Render different types of content based on the "type"
      switch (type) {
        case "blog":
          return (
            <>
              <h1 className="text-2xl mb-2 font-medium inter">
                {article.title}
              </h1>
              {article.coverImageURL && (
                <img
                  src={article.coverImageURL}
                  alt={article.title}
                  className="w-full h-full object-cover"
                />
              )}
              <div>{JSON.parse(article.content).blocks.map(renderBlocks)}</div>
            </>
          );
        case "story":
          return (
            <>
              <h1 className="text-2xl font-bold">{article.title}</h1>
              {article.imageURL && (
                <img
                  src={article.imageURL}
                  alt={article.title}
                  className="w-full h-full object-cover"
                />
              )}
              <p>{article.summary}</p>
              <div>{JSON.parse(article.content).blocks.map(renderBlocks)}</div>
            </>
          );
        case "magzine":
          return (
            <>
              <h1 className="text-2xl font-medium mb-2 inter">
                {article.title}
              </h1>
              {article.coverImageURL && (
                <img
                  src={article.coverImageURL}
                  alt={article.title}
                  className="w-full h-full object-cover"
                />
              )}
              <div>{JSON.parse(article.content).blocks.map(renderBlocks)}</div>
            </>
          );
        case "bookreview":
          return (
            <>
              <h1 className="text-2xl font-bold">{article.bookName}</h1>
              {article.bookImagesURL && (
                <img
                  src={article.bookImagesURL}
                  alt={article.bookName}
                  className="w-full h-full object-cover"
                />
              )}
              {/* Book Reviews might have a different structure */}
              <div>{JSON.parse(article.content).blocks.map(renderBlocks)}</div>
            </>
          );
        default:
          return <p>No valid content type</p>;
      }
    } catch (error) {
      console.error("Error rendering content", error);
      return <p>Error displaying content</p>;
    }
  };

  const renderBlocks = (block, index) => {
    switch (block.type) {
      case "header":
        return (
          <h2
            key={index}
            className="text-xl inter my-2"
            dangerouslySetInnerHTML={{ __html: block.data.text }}
          />
        );
      case "paragraph":
        return (
          <p
            key={index}
            className="my-2 pop"
            dangerouslySetInnerHTML={{ __html: block.data.text }}
          />
        );
      case "list":
        return (
          <ul key={index} className="list-disc list-inside my-2 inter">
            {block.data.items.map((item, idx) => (
              <li
                key={idx}
                className="my-1"
                dangerouslySetInnerHTML={{ __html: item }}
              />
            ))}
          </ul>
        );
      case "quote":
        return (
          <blockquote key={index} className="pl-4 border-l-4 my-2 dada">
            <p dangerouslySetInnerHTML={{ __html: block.data.text }} />
            <cite>{block.data.caption}</cite>
          </blockquote>
        );
      case "code":
        return (
          <div key={index} className="my-2 ">
            <SyntaxHighlighter language="javascript" style={docco}>
              {block.data.code}
            </SyntaxHighlighter>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Layout>
      <div className="container mx-auto my-8">{renderContent()}</div>
    </Layout>
  );
};

export default ContentDetail;
