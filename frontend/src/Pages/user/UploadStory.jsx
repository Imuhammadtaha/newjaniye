import Layout from "../../Components/Layout/Layout";
import UserMenu from "../../Components/Layout/UserMenu";
import { useEffect, useRef, useState } from "react";
import EditorJS from "@editorjs/editorjs";
import Header from "@editorjs/header";
import Quote from "@editorjs/quote";
import CodeTool from "@editorjs/code";
import List from "@editorjs/list";
import Delimiter from "@editorjs/delimiter";
import { SimpleImage } from "../../editor.js";
import axios from "axios";
import { useAuth } from "../../hooks/useAuth.jsx";
import toast from "react-hot-toast";
import { Input, Form } from "antd";

const UploadStory = () => {
  //*states

  const { auth } = useAuth();
  const editorRef = useRef(null);
  const outputRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    isFeatured: false,
    content: "",
  });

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

  const handleSave = async () => {
    const newErrors = {};
    if (!formData.title) newErrors.title = "Title is required";
    if (!formData.summary) newErrors.summary = "Summary is required";
    if (!formData.category) newErrors.category = "Category is required";
    if (!formData.coverImage) {
      newErrors.coverImage = "Cover image is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      // Check if EditorJS is initialized
      if (!editorRef.current) {
        console.error("EditorJS is not initialized.");
        return;
      }

      let editorData;
      try {
        editorData = await editorRef.current.save();
        console.log("EditorJS data:", editorData);
      } catch (editorError) {
        console.error("Error saving EditorJS content:", editorError);
        toast.error("Failed to save content from EditorJS");
        return;
      }

      // FormData for the story
      const storyData = new FormData();
      storyData.append("title", formData.title);
      storyData.append("summary", formData.summary);
      storyData.append("isFeatured", formData.isFeatured);
      storyData.append("category", formData.category);
      storyData.append("content", JSON.stringify(editorData));
      storyData.append("image", formData.coverImage);

      console.log("FormData before sending:");
      for (let [key, value] of storyData.entries()) {
        console.log(key, value);
      }

      setLoading(true);
      const response = await axios.post(
        "http://localhost:5000/api/v1/story/post-a-story",
        storyData,
        {
          headers: {
            Authorization: `${auth.token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status === 201) {
        toast.success("Story Uploaded");
      } else {
        toast.error("Failed to upload story");
      }

      setFormData({
        title: "",
        summary: "",
        isFeatured: false,
        content: "",
      });

      if (editorRef.current) {
        editorRef.current.clear();
      }
      if (outputRef.current) {
        outputRef.current.innerHTML = JSON.stringify(response.data, null, 4);
      }
    } catch (error) {
      toast.error("Error occurred");
      console.error("Error in saving data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="w-full flex">
        <div className="w-1/4">
          <UserMenu />
        </div>
        <div className="w-3/4 max-h-[calc(100vh)] overflow-y-auto">
          <div className="p-4">
            <div className="flex flex-col justify-center items-center  text-center">
              <img src="/images/ye.png" alt="" className="h-20 w-20" />
              <h1 className="text-2xl font-bold mb-4 inter">Create Story</h1>
            </div>

            <div className="mb-4">
              <Form.Item
                layout="vertical"
                label="Title"
                className="text-md pop"
                required
              >
                <Input
                  type="text"
                  id="title"
                  className="border p-2 block w-full"
                  value={formData.title}
                  onChange={handleInputChange}
                />
              </Form.Item>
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
              <h2 className="text-md mb-2 pop">Summary:</h2>
              <textarea
                id="summary"
                className="border p-2 block w-full"
                value={formData.summary}
                onChange={handleInputChange}
              />
              {errors.summary && (
                <p className="text-red-500">{errors.summary}</p>
              )}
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
              <h2 className="text-md mb-2 pop">Magzine Content:</h2>
              <div id="editorjs" className="border p-4"></div>
            </div>

            <div className="flex items-center justify-end">
              <button
                type="submit"
                onClick={handleSave}
                className="pop my-3 flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                {loading ? "Loading..." : "Create Now"}
              </button>
            </div>

            <div className="mt-4">
              <h2 className="text-xl mb-2 pop">Output (Saved Data):</h2>
              <pre ref={outputRef} className="p-4 border bg-gray-100"></pre>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default UploadStory;
