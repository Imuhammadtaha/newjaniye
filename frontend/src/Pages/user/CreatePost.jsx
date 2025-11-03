import Layout from "../../Components/Layout/Layout";
import UserMenu from "../../Components/Layout/UserMenu";
import { useState } from "react";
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

const CreatePost = () => {
  const { auth } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [videoList, setVideoList] = useState([]);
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

      const response = await axios.post(
        "http://localhost:5000/api/v1/post/create-post",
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

  return (
    <Layout>
      <div className="w-full flex">
        <div className="w-1/4">
          <UserMenu />
        </div>
        <div className="w-3/4 max-h-[calc(100vh)] overflow-y-auto">
          <div className="mx-auto bg-white p-8 shadow-md rounded-md">
            <h2 className="text-2xl font-semibold mb-6 pop">Create a Post</h2>

            <Form layout="vertical" onFinish={onFinish}>
              {/* Content Input */}
              <Form.Item
                label="Post Content"
                name="content"
                rules={[
                  { required: true, message: "Please enter the content!" },
                ]}
              >
                <Input.TextArea
                  rows={4}
                  placeholder="Write your post here..."
                />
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
                  {loading ? "Loading..." : "Create Post"}
                </Button>
              </Form.Item>
            </Form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CreatePost;
