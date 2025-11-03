import Layout from "../../Components/Layout/Layout";
import UserMenu from "../../Components/Layout/UserMenu";
import { useState } from "react";
import { Form, Input, message, Select, Tag } from "antd";
import { toast } from "react-hot-toast";
import axios from "axios";
import { useAuth } from "../../hooks/useAuth";

const { TextArea } = Input;
const { Option } = Select;

const AskQuestion = () => {
  const { auth } = useAuth();
  const [tags, setTags] = useState([]);
  const [inputValue, setInputValue] = useState("");

  // Mock categories for select dropdown
  const categories = [
    { label: "Technology", value: "66d38dec8833411a71021cdf" },
    { label: "Artifical Intelligence", value: "66d5ff00d05d217e94bf54fa" },
    { label: "General", value: "66edcb634bea87ca72769eb4" },
  ];

  const handleSubmit = async (values) => {
    const payload = {
      ...values,
      tags: tags,
    };

    try {
      const response = await axios.post(
        "http://localhost:5000/api/v1/question/ask-a-question",
        payload,
        {
          headers: {
            Authorization: `${auth.token}`,
          },
        }
      );
      if (response.status === 200) {
        message.success("Question added");
      }
    } catch (error) {
      console.log("Error", error);
      toast.error("Error in Uploading Question");
    }
  };

  const handleTagClose = (removedTag) => {
    const newTags = tags.filter((tag) => tag !== removedTag);
    setTags(newTags);
  };

  const handleInputConfirm = (e) => {
    e.preventDefault(); // This will prevent form submission
    if (inputValue && !tags.includes(inputValue)) {
      setTags([...tags, inputValue]);
    }
    setInputValue("");
  };

  return (
    <Layout>
      <div className="w-full flex">
        <div className="w-1/4">
          <UserMenu />
        </div>
        <div className="w-3/4 max-h-[calc(100vh)] overflow-y-auto">
          <div className="mx-auto p-6 bg-white shadow-lg rounded-md mt-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
              Ask a Question
            </h2>

            <Form
              layout="vertical"
              onFinish={handleSubmit}
              className="space-y-4"
            >
              {/* Question Input */}
              <Form.Item
                name="question"
                label="Your Question"
                rules={[
                  { required: true, message: "Please enter your question!" },
                ]}
              >
                <TextArea
                  rows={4}
                  placeholder="Type your question here..."
                  className="border border-gray-300 rounded"
                />
              </Form.Item>

              {/* Category Select */}
              <Form.Item
                name="category"
                label="Category"
                rules={[
                  { required: true, message: "Please select a category!" },
                ]}
              >
                <Select
                  placeholder="Select a category"
                  className="border border-gray-300 rounded"
                >
                  {categories.map((category) => (
                    <Option key={category.value} value={category.value}>
                      {category.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              {/* Tags Input */}
              <Form.Item label="Tags">
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Tag
                      key={tag}
                      closable
                      onClose={() => handleTagClose(tag)}
                      className="bg-gray-200 text-black font-medium justify-center flex items-center"
                    >
                      <p className="justify-between pop">{tag}</p>
                    </Tag>
                  ))}
                  <Input
                    type="text"
                    placeholder="Add a tag"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onPressEnter={handleInputConfirm}
                    className="border border-gray-300 rounded w-40"
                  />
                  <button
                    onClick={(e) => handleInputConfirm(e)} // Pass the event to the handler
                    className="ml-2 bg-gray-100 text-black p-3 rounded-md inter"
                  >
                    Add Tag
                  </button>
                </div>
              </Form.Item>

              {/* Submit Button */}
              <Form.Item>
                <button className="pop my-3 flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                  Submit Question
                </button>
              </Form.Item>
            </Form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AskQuestion;
