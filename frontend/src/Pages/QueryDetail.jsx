import { useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { Card, Tag, Space, Typography, Button, Avatar, Divider } from "antd";
import { LikeOutlined, DislikeOutlined, EyeOutlined } from "@ant-design/icons";
import { motion } from "framer-motion";
import Layout from "../Components/Layout/Layout";

const { Title, Text } = Typography;

const QueryDetail = () => {
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const id = query.get("id");
  const [question, setQuestion] = useState(null);

  useEffect(() => {
    const fetchQuestion = async () => {
      try {
        const response = await axios.get(
          `http://localhost:5000/api/v1/question/get-question/${id}`
        );
        setQuestion(response.data.question);
      } catch (error) {
        console.error("Failed to fetch question", error);
      }
    };

    fetchQuestion();
  }, [id]);

  return (
    <Layout>
      <div className="min-h-screen bg-white p-8 font-inter">
        {question ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* User Info + Question Card */}
            <Card
              style={{
                width: "100%",
                marginBottom: "20px",
                borderRadius: "15px",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
              }}
              bodyStyle={{ padding: "20px" }}
            >
              {/* User Avatar + Name */}
              <Space
                size="middle"
                style={{ display: "flex", alignItems: "center" }}
              >
                {question.user && question.user.imageURL && (
                  <Avatar
                    src={question.user.imageURL}
                    size={64}
                    style={{ borderRadius: "50%" }}
                  />
                )}
                <div>
                  <Text strong className="text-xl text-gray-800">
                    {question.user.name}
                  </Text>
                  <Text type="secondary" className="block text-sm">
                    {new Date(question.createdAt).toLocaleDateString()}
                  </Text>
                </div>
              </Space>

              {/* Question Text */}
              <Title
                level={3}
                className="text-gray-900 mt-4"
                style={{ lineHeight: "1.5" }}
              >
                {question.question}
              </Title>

              {/* Interaction Icons */}
              <Space size="middle" className="mt-4 text-gray-700">
                <EyeOutlined /> <Text>{question.views} Views</Text>
                <Button type="link" className="hover:text-green-500">
                  <LikeOutlined /> {question.upVotes}
                </Button>
                <Button type="link" className="hover:text-red-500">
                  <DislikeOutlined /> {question.downVotes}
                </Button>
              </Space>

              {/* Tags */}
              <Space wrap className="mt-4">
                {Array.isArray(question.tags) &&
                  question.tags.map((tag, index) => (
                    <Tag color="blue" key={index} className="px-3 py-1 text-sm">
                      #{tag}
                    </Tag>
                  ))}
              </Space>
            </Card>

            <Divider />

            {/* Answers Section */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <Title level={4} className="text-gray-900">
                Answers
              </Title>
              {question.answers.length > 0 ? (
                question.answers.map((answer) => (
                  <Card
                    key={answer._id}
                    style={{
                      marginBottom: "20px",
                      borderRadius: "15px",
                      boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
                    }}
                    bodyStyle={{ padding: "15px" }}
                    actions={[
                      <Button
                        type="text"
                        icon={<LikeOutlined />}
                        className="hover:text-green-500"
                        key={answer._id}
                      >
                        {answer.likes.length}
                      </Button>,
                      <Button
                        type="text"
                        icon={<DislikeOutlined />}
                        className="hover:text-red-500"
                        key={answer._id}
                      >
                        {answer.dislikes.length}
                      </Button>,
                    ]}
                  >
                    <Text className="text-gray-800 text-base">
                      {answer.content}
                    </Text>
                    <br />
                    <Text type="secondary" className="text-sm">
                      Answered by: <strong>{answer.user.name}</strong> •{" "}
                      {new Date(answer.createdAt).toLocaleDateString()}
                    </Text>
                  </Card>
                ))
              ) : (
                <Text className="text-gray-500">No answers yet.</Text>
              )}
            </motion.div>
          </motion.div>
        ) : (
          <p className="text-center text-gray-500">Loading...</p>
        )}
      </div>
    </Layout>
  );
};

export default QueryDetail;
