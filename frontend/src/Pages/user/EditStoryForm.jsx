import { useEffect, useRef, useState } from "react";
import Layout from "../../Components/Layout/Layout";
import axios from "axios";
import { Input } from "antd";
import { useAuth } from "../../hooks/useAuth";
import EditorJS from "@editorjs/editorjs";
import Header from "@editorjs/header";
import Quote from "@editorjs/quote";
import CodeTool from "@editorjs/code";
import List from "@editorjs/list";
import Delimiter from "@editorjs/delimiter";
import { SimpleImage } from "../../editor.js";
import toast from "react-hot-toast";
import { useLocation } from "react-router-dom";

const EditStoryForm = () => {
  const { auth } = useAuth();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const slug = queryParams.get("slug");

  const editorRef = useRef(null);
  const outputRef = useRef(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSingleBlog = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `http://localhost:5000/api/v1/story/get-story/${slug}`
        );
        if (res.status === 201) {
          setLoading(false);
          const storyData = res.data.story;

          // Set form data
          setFormData({
            title: storyData.title || "",
            category: storyData.category || "",
            summary: storyData.summary || "",
            isFeatured: storyData.isFeatured || false,
            coverImage: null,
          });

          // Parse blog content
          const parsedContent = JSON.parse(storyData.content);

          if (parsedContent && Array.isArray(parsedContent.blocks)) {
            // Attempt to render blocks in EditorJS
            try {
              if (editorRef.current) {
                editorRef.current.blocks.render(parsedContent);
              }
            } catch (renderError) {
              console.error("Error rendering blocks:", renderError);
              toast.error("Error in rendering blog content");
            }
          } else {
            console.error("Invalid content format: ", parsedContent);
            toast.error("Invalid blog content format");
          }
        }
      } catch (error) {
        console.log(error);
        toast.error("Error in fetching blog");
      }
    };
    fetchSingleBlog();
  }, [slug]);

  // ! EDITOR JS

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!editorRef.current) {
      editorRef.current = new EditorJS({
        autofocus: true,
        holder: "editorjs",
        tools: {
          header: {
            class: Header,
            inlineToolbar: true,
            config: {
              placeholder: "Enter a Heading",
              levels: [1, 2, 3, 4, 5, 6],
            },
            shortcut: "CMD+SHIFT+H",
          },
          image: {
            class: SimpleImage,
            inlineToolbar: true,
          },
          quote: {
            class: Quote,
            inlineToolbar: true,
            config: {
              quotePlaceholder: "Enter a quote",
              captionPlaceholder: "Quote's author",
            },
            shortcut: "CMD+SHIFT+O",
          },
          list: {
            class: List,
            inlineToolbar: true,
            shortcut: "CMD+SHIFT+L",
          },
          code: CodeTool,
          delimiter: Delimiter,
        },
      });
    }
  }, []);

  const handleInputChange = (e) => {
    const { id, value, type, checked, files } = e.target;
    setFormData({
      ...formData,
      [id]: type === "checkbox" ? checked : type === "file" ? files[0] : value,
    });
    setErrors({
      ...errors,
      [id]: "",
    });
  };

  const handleUpdateBlog = async (e) => {
    e.preventDefault();
    try {
      // Save content from Editor.js
      const editorContent = await editorRef.current.save();

      const updatedFormData = new FormData();

      updatedFormData.append("title", formData.title);

      updatedFormData.append("category", formData.category);

      updatedFormData.append("summary", formData.summary);
      updatedFormData.append("isFeatured", formData.isFeatured);
      updatedFormData.append("content", JSON.stringify(editorContent));

      // Append the cover image file if it exists
      if (formData.coverImage) {
        updatedFormData.append("image", formData.coverImage);
      }

      // Send updated blog data
      const res = await axios.put(
        `http://localhost:5000/api/v1/story/edit-story/${slug}`,
        updatedFormData,
        { headers: { Authorization: `${auth.token}` } }
      );

      if (res.status === 200) {
        setLoading(false);
        toast.success("Story Updated Successfully");
      }
    } catch (error) {
      console.log(error);
      toast.error("Error in updating Story");
    }
  };

  return (
    <Layout>
      <div className="container mx-auto">
        <div className="p-4">
          <div className="flex flex-col justify-center items-center  text-center">
            <img src="/images/ye.png" alt="" className="h-20 w-20" />
            <h1 className="text-2xl font-bold mb-4 inter">Edit Story</h1>
          </div>

          <div className="mb-4">
            <Input
              type="text"
              id="title"
              className="border p-2 block w-full"
              value={formData.title}
              onChange={handleInputChange}
            />

            {errors.title && <p className="text-red-500">{errors.title}</p>}
          </div>

          <div className="mb-4">
            <h2 className="text-md mb-2 pop">Category:</h2>
            <select
              id="category"
              className="border p-2 block w-full"
              value={formData.category}
              onChange={handleInputChange}
            >
              <option value="66d38dec8833411a71021cdf">Tech</option>
              <option value="66d5ff00d05d217e94bf54fa">
                Artificial Intelligence
              </option>
              <option value="66edcb634bea87ca72769eb4">General</option>
            </select>
            {errors.category && (
              <p className="text-red-500">{errors.category}</p>
            )}
          </div>

          <div className="mb-4">
            <h2 className="text-md mb-2 pop">Status:</h2>
            <select
              id="status"
              className="border p-2 block w-full"
              value={formData.status}
              onChange={handleInputChange}
            >
              <option value="draft" className="pop">
                Draft
              </option>
              <option value="published" className="pop">
                Published
              </option>
            </select>
          </div>

          <div className="mb-4">
            <h2 className="text-md mb-2 pop">Summary:</h2>
            <textarea
              rows={7}
              id="summary"
              className="border block w-full"
              value={formData.summary}
              onChange={handleInputChange}
            />
            {errors.summary && <p className="text-red-500">{errors.summary}</p>}
          </div>

          <div className="mb-4">
            <h2 className="text-md mb-2 pop">Is Featured:</h2>
            <input
              type="checkbox"
              id="isFeatured"
              disabled
              checked={formData.isFeatured}
              onChange={handleInputChange}
            />
          </div>

          <div className="mb-4">
            <h2 className="text-md mb-2 pop">Cover Image</h2>
            <input
              type="file"
              id="coverImage"
              className="border p-2 block w-full"
              onChange={handleInputChange}
            />
            {errors.coverImage && (
              <p className="text-red-500">{errors.coverImage}</p>
            )}
          </div>

          <div className="mb-4">
            <h2 className="text-md mb-2 pop">Blog Content:</h2>
            <div id="editorjs" className="border p-4"></div>
          </div>

          <div className="flex items-center justify-end">
            <button
              type="submit"
              onClick={handleUpdateBlog}
              className="pop my-3 flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              {loading ? "Loading..." : "Edit Now"}
            </button>
          </div>

          <div className="mt-4">
            <h2 className="text-xl mb-2 pop">Output (Saved Data):</h2>
            <pre ref={outputRef} className="p-4 border bg-gray-100"></pre>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default EditStoryForm;
