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
import { Input, Select, Form } from "antd";

const { Option } = Select;

const CreateBookReview = () => {
  //* states
  const { auth } = useAuth();
  const editorRef = useRef(null);
  const outputRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    bookName: "",
    summary: "",
    category: "",
    status: "",
    isFeatured: false,
    tags: "",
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
    if (!formData.bookName) newErrors.bookName = "Book Name is required";
    if (!formData.tags) newErrors.tags = "Tags are required";
    if (!formData.category) newErrors.category = "Category is required";
    if (!formData.summary) newErrors.summary = "Summary is required";
    if (!formData.coverImage) newErrors.coverImage = "Cover image is required";
    if (!formData.status) newErrors.status = "Status is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const editorData = await editorRef.current.save();

      // FormData for the blog post
      const bookData = new FormData();
      bookData.append("bookName", formData.bookName); //d
      bookData.append("summary", formData.summary); //d
      bookData.append("category", formData.category); //d
      bookData.append("status", formData.status); //d
      bookData.append("isFeatured", formData.isFeatured); //d
      bookData.append("tags", formData.tags); //d
      bookData.append("image", formData.coverImage);
      bookData.append("content", JSON.stringify(editorData)); //d

      setLoading(true);
      const response = await axios.post(
        "http://localhost:5000/api/v1/book/add-book-review",
        bookData,
        {
          headers: {
            Authorization: `${auth.token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status === 201) {
        toast.success("Book Review Added");
        setLoading(false);
      }

      // Reset form and editor
      setFormData({
        bookName: "",
        summary: "",
        category: "",
        status: "",
        isFeatured: false,
        tags: "",
        content: "",
      });

      if (editorRef.current) {
        editorRef.current.clear();
      }
      if (outputRef.current) {
        outputRef.current.innerHTML = JSON.stringify(response.data, null, 4);
      }
    } catch (error) {
      toast.error("Error Occured");
      console.error("Error saving data:", error);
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
              <h1 className="text-2xl font-bold mb-4 inter">Add Book Review</h1>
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
                  id="bookName"
                  className="border p-2 block w-full"
                  value={formData.bookName}
                  onChange={handleInputChange}
                />
              </Form.Item>
              {errors.title && <p className="text-red-500">{errors.title}</p>}
            </div>

            <div className="mb-4">
              <label htmlFor="tags" className=" text-md mb-4 pop ">
                Tags
              </label>
              <Select
                mode="tags"
                id="tags"
                placeholder="Enter tags"
                value={formData.tags}
                onChange={(value) => setFormData({ ...formData, tags: value })}
                style={{ width: "100%" }}
                className="border mt-4 block w-full"
              >
                {/* Optional predefined options */}
                <Option value="React">React</Option>
                <Option value="JavaScript">JavaScript</Option>
                <Option value="CSS">CSS</Option>
              </Select>
              {errors.tags && <p className="text-red-500">{errors.tags}</p>}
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
              {errors.status && <p className="text-red-500">{errors.status}</p>}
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
              <h2 className="text-md mb-2 pop">Review Content:</h2>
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

export default CreateBookReview;
