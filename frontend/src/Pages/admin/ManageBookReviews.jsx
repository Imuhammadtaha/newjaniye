import Layout from "../../Components/Layout/Layout";
import AdminMenu from "../../Components/Layout/AdminMenu";
import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import toast from "react-hot-toast";
import axios from "axios";
import { Button, Modal } from "antd";
import { DeleteOutlined, FlagOutlined, StarOutlined } from "@ant-design/icons";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";

const ManageBookReviews = () => {
  const { auth } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [id, setId] = useState(null);
  const [open, setOpen] = useState(false);
  const [open1, setOpen1] = useState(false);
  const [open2, setOpen2] = useState(false);
  const [days, setDays] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAllBlogsForAdmin = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/v1/admin/get-all-reviews`,
          { headers: { Authorization: `${auth.token}` } }
        );
        if (res.status === 201) {
          setBlogs(res.data.reviews); // Set reviews data into state
        }
      } catch (error) {
        console.log(error);
        toast.error(error.response.data.message);
      }
    };
    fetchAllBlogsForAdmin();
  }, [auth.token]);

  const clearState = () => {
    setId(null);
  };

  const handleFeatureBlog = async () => {
    setLoading(true);
    try {
      const response = await axios.put(
        `http://localhost:5000/api/v1/admin/feature-book-review/${id}`,
        { featuredForDays: days },
        { headers: { Authorization: `${auth.token}` } }
      );
      if (response.status === 200) {
        toast.success("Book Review Featured Successfully");
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response.data.message);
    }
  };

  const handleFlagBlog = async () => {
    try {
      setLoading(true);

      const res = await axios.put(
        `http://localhost:5000/api/v1/admin/flag-book-review/${id}`,
        {},
        {
          headers: { Authorization: `${auth.token}` },
        }
      );

      if (res.status === 200) {
        toast.success("Book Review Flagged Successfully");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "An error occurred");
    } finally {
      setLoading(false); // Ensure loading is stopped in both success and error cases
    }
  };

  const handleDeleteBlog = async () => {
    try {
      setLoading(true);
      const res = await axios.put(
        `http://localhost:5000/api/v1/admin/delete-book-review/${id}`,
        {},
        { headers: { Authorization: `${auth.token}` } }
      );
      if (res.status === 201) {
        toast.success("Book Review Deleted Successfully");
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response.data.message);
    }
  };

  return (
    <Layout>
      <div className="w-full flex">
        <div className="w-1/4">
          <AdminMenu />
        </div>
        <div className="w-3/4 max-h-[calc(100vh)] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6 p-4">
            {blogs.map((blog, index) => (
              <div
                key={index}
                className="bg-white shadow-md rounded-lg overflow-hidden transition-transform transform hover:scale-105 duration-300"
              >
                <img
                  src={
                    blog.bookImagesURL.length > 0
                      ? blog.bookImagesURL[0]
                      : "https://via.placeholder.com/400"
                  }
                  alt={blog.bookName}
                  className="h-48 w-full object-cover"
                />

                {/* Blog Content */}
                <div className="p-6">
                  {/* Blog Title */}
                  <h2 className="text-xl inter font-bold text-gray-900 hover:text-indigo-600 transition-colors duration-200">
                    {blog.bookName}
                  </h2>

                  {/* Blog Summary */}
                  <p className="text-gray-700 mt-4 text-sm inter">
                    {blog.summary.slice(0, 90)}...
                  </p>

                  {/* Tags */}
                  <div className="mt-4">
                    {blog.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inter inline-block bg-indigo-50 text-indigo-800 text-xs px-2 py-1 rounded-full mr-2 mb-2"
                      >
                        {tag.slice(0, 10)}...
                      </span>
                    ))}
                  </div>

                  {/* Likes and Views */}
                  <div className="mt-6 flex justify-between items-center">
                    <div className="flex items-center space-x-2 text-gray-500">
                      <span className="flex items-center inter">
                        👍 {blog.upVotes}
                      </span>
                      <span className="flex items-center inter">
                        👎 {blog.downVotes}
                      </span>
                    </div>
                    <div
                      className="text-gray-500 inter"
                      style={{ fontFamily: "sans-serif" }}
                    >
                      {blog.views} Views
                    </div>

                    <div
                      className="text-xs inter text-gray-400 underline cursor-pointer"
                      onClick={() => {
                        setIsModalVisible(true);
                        setId(blog._id);
                      }}
                    >
                      <h1>Edit</h1>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {id && (
        <>
          <Modal
            title="Edit Book Review"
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
                <span>Delete Review</span>
              </Button>
              ,
              <Button
                key="flag"
                className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold py-2 px-4 rounded shadow-lg transition duration-300 ease-in-out flex items-center space-x-2"
                icon={<FlagOutlined />}
                onClick={() => {
                  setOpen1(true);
                }}
              >
                <span>Flag Review</span>
              </Button>
              ,
              <Button
                key="feature"
                type="primary"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded shadow-lg transition duration-300 ease-in-out flex items-center space-x-2 mx-3"
                icon={<StarOutlined />}
                onClick={() => {
                  setOpen(true);
                }}
              >
                <span>Feature Review</span>
              </Button>
            </div>
          </Modal>
        </>
      )}
      {/* Dialog Feature */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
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
                      Feature This Book Review&nbsp;?
                    </DialogTitle>
                    <div className="w-full">
                      <div className="mt-2">
                        <div className="col-span-full">
                          <label
                            htmlFor="instituion"
                            className="pop block text-sm font-medium leading-6 text-gray-900"
                          >
                            Feature For
                          </label>
                          <div className="mt-2">
                            <input
                              id="street-address"
                              name="text"
                              type="number"
                              required
                              value={days}
                              onChange={(e) => {
                                setDays(e.target.value);
                              }}
                              placeholder="Days For Feature"
                              autoComplete="street-address"
                              className="pop px-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                <button
                  type="button"
                  className="inter w-full justify-center rounded-md bg-cyan-600 px-3  text-sm font-semibold text-white shadow-sm hover:bg-red-500 sm:ml-3 sm:w-auto"
                  onClick={handleFeatureBlog}
                >
                  {loading ? "Loading " : "  Feature"}
                </button>
                <button
                  type="button"
                  data-autofocus
                  onClick={() => {
                    setOpen(false);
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
      {/* Dialog Flag */}

      <Dialog
        open={open1}
        onClose={() => setOpen1(false)}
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
                      Flag This Review&nbsp;?
                    </DialogTitle>
                    <div className="w-full">
                      <p className="text-sm text-gray-500">
                        Are you sure you want to Flag this Review?
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                <button
                  type="button"
                  className="inter w-full justify-center rounded-md bg-yellow-600 px-3  text-sm font-semibold text-white shadow-sm hover:bg-red-500 sm:ml-3 sm:w-auto"
                  onClick={handleFlagBlog}
                >
                  {loading ? "Loading " : "  Flag"}
                </button>
                <button
                  type="button"
                  data-autofocus
                  onClick={() => {
                    setOpen1(false);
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
                      Delete This Book Review&nbsp;?
                    </DialogTitle>
                    <div className="w-full">
                      <p className="text-sm text-gray-500">
                        Are you sure you want to delete this book review? All of your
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

export default ManageBookReviews;
