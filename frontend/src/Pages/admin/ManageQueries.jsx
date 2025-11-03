import Layout from "../../Components/Layout/Layout";
import AdminMenu from "../../Components/Layout/AdminMenu";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../hooks/useAuth";
import axios from "axios";
import { Card, Tag, Avatar, Tooltip } from "antd";
import { EyeOutlined, LikeOutlined, DislikeOutlined } from "@ant-design/icons";
import { Button, Modal } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";

const ManageQueries = () => {
  const { auth } = useAuth();
  const [queries, setQueries] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [open2, setOpen2] = useState(false);

  const [loading, setLoading] = useState(false);
  const [id, setId] = useState(null);

  useEffect(() => {
    const fetchAllQueriesForAdmin = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/v1/admin/get-all-questions`,
          { headers: { Authorization: `${auth.token}` } }
        );
        if (res.status === 201) {
          setQueries(res.data.queries);
        }
      } catch (error) {
        console.log(error);
        toast.error(error.response.data.message);
      }
    };
    fetchAllQueriesForAdmin();
  }, [auth.token]);

  const handleDeleteBlog = async () => {
    try {
      setLoading(true);
      const res = await axios.put(
        `http://localhost:5000/api/v1/admin/delete-query/${id}`,
        {},
        { headers: { Authorization: `${auth.token}` } }
      );
      if (res.status === 200) {
        toast.success("Question Deleted Successfully");
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response.data.message);
    }
  };

  const clearState = () => {
    setId(null);
  };

  return (
    <Layout>
      <div className="w-full flex">
        <div className="w-1/4">
          <AdminMenu />
        </div>
        <div className="w-3/4 max-h-[calc(100vh)] overflow-y-auto p-8">
          <h1 className="inter text-2xl font-bold mb-6 text-gray-800">
            Manage Queries
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {queries.map((query) => (
              <Card
                key={query._id}
                className="shadow-md rounded-lg transition-all hover:shadow-xl"
                style={{ border: "1px solid #e0e0e0" }}
                bodyStyle={{ padding: "16px" }}
              >
                <div className="flex items-center mb-4">
                  <Avatar src={query.user.imageURL} size={48} />
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">
                      {query.user.name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {new Date(query.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <h2 className="text-gray-900 font-semibold text-lg">
                  {query.question}
                </h2>
                <div className="mt-2 mb-4">
                  {query.tags.map((tag, index) => (
                    <Tag key={index} color="blue" className="mb-1">
                      {tag}
                    </Tag>
                  ))}
                </div>
                <div className="flex justify-between items-center">
                  <Tooltip title="Views">
                    <EyeOutlined className="text-gray-600" />
                    <span className="ml-2 text-gray-600">{query.views}</span>
                  </Tooltip>
                  <Tooltip title="Likes">
                    <LikeOutlined className="text-green-500" />
                    <span className="ml-2 text-gray-600">
                      {query.likes.length}
                    </span>
                  </Tooltip>
                  <Tooltip title="Dislikes">
                    <DislikeOutlined className="text-red-500" />
                    <span className="ml-2 text-gray-600">
                      {query.dislikes.length}
                    </span>
                  </Tooltip>
                  <div
                    className="text-xs inter text-gray-400 underline cursor-pointer"
                    onClick={() => {
                      setIsModalVisible(true);
                      setId(query._id);
                    }}
                  >
                    <h1>Edit</h1>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          {id && (
            <>
              <Modal
                title="Edit Query"
                open={isModalVisible}
                onCancel={() => {
                  setIsModalVisible(false);
                  clearState();
                }}
                footer={[]}
                centered
              >
                <div className="flex flex-col md:flex-row items-center justify-center">
                  <Button
                    key="delete"
                    type="danger"
                    className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded shadow-lg transition duration-300 ease-in-out flex items-center space-x-2 mx-3"
                    icon={<DeleteOutlined />}
                    onClick={() => {
                      setOpen2(true);
                    }}
                  >
                    <span>Delete This Query</span>
                  </Button>
                </div>
              </Modal>
            </>
          )}
        </div>
      </div>
      {/* Dialog DELETE */}
      <Dialog
        open={open2}
        onClose={() => setOpen2(false)}
        className="relative z-100"
        style={{ position: "absolute", zIndex: "1000000" }}
      >
        <DialogBackdrop
          transition
          className=" inter fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity data-[closed]:opacity-0 data-[enter]:duration-300 data-[leave]:duration-200 data-[enter]:ease-out data-[leave]:ease-in"
        />

        <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <DialogPanel
              transition
              className="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all data-[closed]:translate-y-4 data-[closed]:opacity-0 data-[enter]:duration-300 data-[leave]:duration-200 data-[enter]:ease-out data-[leave]:ease-in sm:my-8 sm:w-full sm:max-w-lg data-[closed]:sm:translate-y-0 data-[closed]:sm:scale-95"
            >
              <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10"></div>
                  <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                    <DialogTitle
                      as="h3"
                      className="text-base font-semibold leading-6 text-gray-900"
                    >
                      Delete This Blog&nbsp;?
                    </DialogTitle>
                    <div className="w-full">
                      <p className="text-sm text-gray-500">
                        Are you sure you want to delete this blog? All of your
                        data will be permanently removed. This action cannot be
                        undone.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                <button
                  type="button"
                  className=" w-full justify-center rounded-md bg-red-600 px-3  text-sm font-semibold text-white shadow-sm hover:bg-red-500 sm:ml-3 sm:w-auto"
                  onClick={handleDeleteBlog}
                >
                  {loading ? "Loading..." : "Delete"}
                </button>
                <button
                  type="button"
                  data-autofocus
                  onClick={() => {
                    setOpen2(false);
                  }}
                  className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
                >
                  Cancel
                </button>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </Layout>
  );
};

export default ManageQueries;
