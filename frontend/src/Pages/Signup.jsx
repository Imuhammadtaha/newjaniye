import toast from "react-hot-toast";
import Layout from "../Components/Layout/Layout";
import { useForm, Controller } from "react-hook-form";
import axios from "axios";
import { useState } from "react";
import { Spin } from "antd";

const Signup = () => {
  const [loading, setLoading] = useState(false);
  const { control, handleSubmit, register } = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      address: "",
    },
  });

  // Function to handle form submission
  const onSubmit = async (data) => {
    const formData = new FormData();

    // Append the fields to the formData
    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("password", data.password);
    formData.append("phone", data.phone);
    formData.append("address", data.address);

    // Append the profile picture if it exists
    if (data.profilePic && data.profilePic.length > 0) {
      formData.append("image", data.profilePic[0]);
    }

    try {
      setLoading(true);
      console.log(formData);
      const res = await axios.post(
        `http://localhost:5000/api/v1/auth/signup`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      if (res) {
        toast.success("Signup Successful");
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
      toast.error("Error in registration");
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    window.location.href = "http://localhost:5000/auth/google";
  };

  return (
    <Layout>
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <form
          className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="w-full flex items-center text-center justify-center">
            <img
              src="./images/ye.png"
              alt=""
              className="h-auto w-20 hidden md:block "
            />
          </div>
          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="pop w-full text-center larger-shadow mt-5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-black shadow-sm"
          >
            <div className="flex justify-center items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                x="0px"
                y="0px"
                width="30"
                height="30"
                className="me-1"
                viewBox="0 0 48 48"
              >
                <path
                  fill="#FFC107"
                  d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
                ></path>
                <path
                  fill="#FF3D00"
                  d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
                ></path>
                <path
                  fill="#4CAF50"
                  d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
                ></path>
                <path
                  fill="#1976D2"
                  d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
                ></path>
              </svg>
              Sign Up with Google
            </div>
          </button>

          <div className="container text-center pt-4">
            <h1 className="pop font-bold">OR</h1>
          </div>

          {/* Name Field */}
          <div className="col-span-full">
            <label
              htmlFor="name"
              className="pop block text-sm font-medium leading-6 text-gray-900"
            >
              Name
            </label>
            <div className="mt-2">
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    id="name"
                    type="text"
                    placeholder="Muhammad Taha"
                    className="pop px-2 py-3 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                  />
                )}
              />
            </div>
          </div>

          {/* Email Field */}
          <div className="col-span-full">
            <label
              htmlFor="email"
              className="pop block text-sm font-medium leading-6 text-gray-900"
            >
              Email address
            </label>
            <div className="mt-2">
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    id="email"
                    type="email"
                    placeholder="mail@example.com"
                    className="pop px-2 py-3 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                  />
                )}
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="col-span-full">
            <label
              htmlFor="password"
              className="block pop text-sm font-medium leading-6 text-gray-900"
            >
              Password
            </label>
            <div className="mt-2">
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    id="password"
                    type="password"
                    placeholder="Enter Your Password"
                    className="pop px-2 py-3 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                  />
                )}
              />
            </div>
          </div>

          {/* Phone Field */}
          <div className="col-span-full">
            <label
              htmlFor="phone"
              className="pop block text-sm font-medium leading-6 text-gray-900"
            >
              Phone
            </label>
            <div className="mt-2">
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    id="phone"
                    type="text"
                    placeholder="1234567890"
                    className="pop px-2 py-3 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                  />
                )}
              />
            </div>
          </div>

          {/* Address Field */}
          <div className="col-span-full">
            <label
              htmlFor="address"
              className="pop block text-sm font-medium leading-6 text-gray-900"
            >
              Address
            </label>
            <div className="mt-2">
              <Controller
                name="address"
                control={control}
                render={({ field }) => (
                  <textarea
                    {...field}
                    id="address"
                    placeholder="Karachi Pakistan"
                    className="pop px-2 py-3 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                  />
                )}
              />
            </div>
          </div>

          {/* File Upload Field */}
          <div className="col-span-full">
            <label
              htmlFor="profilePic"
              className="block pop text-sm font-medium leading-6 text-gray-900"
            >
              Profile Picture
            </label>
            <div className="mt-2">
              <input
                type="file"
                {...register("profilePic")} 
                id="profilePic"
                className="pop px-2 py-3 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="pop my-3 flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              {loading ? <Spin /> : "Sign up"}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default Signup;
