import Layout from "../../Components/Layout/Layout";
import { useEffect, useState } from "react";
const { Option } = Select;

import {
  Form,
  Input,
  Button,
  Select,
  Upload,
  message,
  AutoComplete,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import toast from "react-hot-toast";
import axios from "axios";
import { useAuth } from "../../hooks/useAuth.jsx";
import { useLocation } from "react-router-dom";

const EditPostForm = () => {
  const { auth } = useAuth();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const slug = queryParams.get("slug");
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [videoList, setVideoList] = useState([]);
  const [form] = Form.useForm(); // create a form instance

  //eslint-disable-next-line
  const [mentionOptions, setMentionOptions] = useState([
    { value: "@john" },
    { value: "@doe" },
    { value: "@jane" },
  ]);

  const handleImageChange = ({ fileList }) => setFileList(fileList);
  const handleVideoChange = ({ fileList }) => setVideoList(fileList);

  const onFinish = async (values) => {
    console.log("Form values:", values);

    try {
      const formData = new FormData();
      formData.append("content", values.content);
      formData.append("mentions", values.mentions);
      formData.append("status", values.status);
      if (values.image && values.image.file) {
        formData.append("image", values.image.file.originFileObj);
      }

      if (values.video && values.video.file) {
        formData.append("video", values.video.file.originFileObj);
      }

      const response = await axios.put(
        `http://localhost:5000/api/v1/post/edit-post/${slug}`,
        formData,
        {
          headers: {
            Authorization: `${auth.token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status === 201) {
        message.success("Post successfully created!");
        setLoading(false);
      }
    } catch (error) {
      console.log("error", error);
      toast.error(error.data.message);
    }
  };

  useEffect(() => {
    const fetchSinglePost = async () => {
      try {
        const response = await axios.get(
          `http://localhost:5000/api/v1/post/get-post/${slug}`
        );
        if (response.status === 200) {
          toast.success("Post Fetched");

          const post = response.data.post;

          // Set initial values in the form
          form.setFieldsValue({
            content: post.content,
            status: post.status,
            mention: post.mentions || "", // Set mentions if available
          });

          // If post has image or video, set the file list
          // For images
          if (post.imageURL && typeof post.imageURL === "string") {
            setFileList([
              {
                uid: "-1",
                name: "image.png",
                status: "done",
                url: post.imageURL, // Ensure this is a string
              },
            ]);
          }

          // For videos
          if (post.videoURL && typeof post.videoURL === "string") {
            setVideoList([
              {
                uid: "-1",
                name: "video.mp4",
                status: "done",
                url: post.videoURL, // Ensure this is a string
              },
            ]);
          }
        }
      } catch (error) {
        console.log(error);
        toast.error(error.response.data.message);
      }
    };

    fetchSinglePost();
  }, [slug, form]);

  return (
    <Layout>
      <div className="container mx-auto">
        <div className="mx-auto bg-white p-8 shadow-md rounded-md">
          <h2 className="text-2xl font-semibold mb-6 pop">Edit Post</h2>

          <Form form={form} layout="vertical" onFinish={onFinish}>
            {/* Content Input */}
            <Form.Item
              label="Post Content"
              name="content"
              rules={[{ required: true, message: "Please enter the content!" }]}
            >
              <Input.TextArea rows={4} placeholder="Write your post here..." />
            </Form.Item>

            {/* Status Select */}
            <Form.Item
              label="Status"
              name="status"
              rules={[{ required: true, message: "Please select a status!" }]}
            >
              <Select placeholder="Select status">
                <Option value="draft">Draft</Option>
                <Option value="published">Published</Option>
              </Select>
            </Form.Item>

            {/* Mention Users */}
            <Form.Item label="Mention User" name="mention">
              <AutoComplete
                style={{ width: "100%" }}
                options={mentionOptions}
                placeholder="Mention a user (e.g., @john)"
                filterOption={(inputValue, option) =>
                  option.value
                    .toUpperCase()
                    .indexOf(inputValue.toUpperCase()) !== -1
                }
              />
            </Form.Item>

            {/* Image Upload */}
            <Form.Item label="Upload Image" name="image">
              <Upload
                accept="image/*"
                listType="picture"
                fileList={fileList}
                onChange={handleImageChange}
                beforeUpload={() => false} // to prevent automatic upload
              >
                <Button icon={<UploadOutlined />}>Upload Image</Button>
              </Upload>
            </Form.Item>

            {/* Video Upload */}
            <Form.Item label="Upload Video" name="video">
              <Upload
                listType="picture"
                accept="video/*"
                fileList={videoList}
                onChange={handleVideoChange}
                beforeUpload={() => false}
              >
                <Button icon={<UploadOutlined />}>Upload Video</Button>
              </Upload>
            </Form.Item>

            {/* Submit Button */}
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                className="pop my-3 flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                {loading ? "Loading..." : "Edit Post"}
              </Button>
            </Form.Item>
          </Form>
        </div>
      </div>
    </Layout>
  );
};

export default EditPostForm;
