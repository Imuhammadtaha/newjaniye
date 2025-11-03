import { Spin } from "antd";
import Layout from "../Components/Layout/Layout";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const queryParams = new URLSearchParams(location.search);
  const email = queryParams.get("email");

  const resetPassword = async (e) => {
    e.preventDefault();
    try {
      if (newPassword === confirmPassword) {
        setLoading(true);
        const res = await axios.post(
          "http://localhost:5000/api/v1/auth/forgot-password/reset",
          { email, newPassword },
          { headers: { "Content-Type": "application/json" } }
        );
        if (res) {
          toast.success("Password Changed Successfully");
          setLoading(false);
          navigate("/login");
        }
      } else {
        toast.error("Password Not Matched");
      }
    } catch (error) {
      console.log(error);
      toast.error("Error in reseting");
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <form className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm">
          <div className="w-full flex items-center text-center justify-center">
            <img
              src="/images/ye.png"
              alt=""
              className="h-auto w-20 hidden md:block "
            />
          </div>
          <div className="col-span-full">
            <label
              htmlFor="street-address"
              className="pop block text-sm font-medium leading-6 text-gray-900"
            >
              Enter new password
            </label>
            <div className="mt-2">
              <input
                id="street-address"
                name="street-address"
                type="text"
                disabled={loading}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                }}
                required
                placeholder="6-digit Long password"
                autoComplete="street-address"
                className="px-2 block w-full rounded-md border-0 py-3 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
              />
            </div>
          </div>
          <div className="col-span-full mt-2">
            <label
              htmlFor="street-address"
              className="pop block text-sm font-medium leading-6 text-gray-900"
            >
              Re-enter password
            </label>
            <div className="mt-2">
              <input
                id="street-address"
                name="street-address"
                type="text"
                disabled={loading}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                }}
                required
                placeholder="Confirm Password"
                autoComplete="street-address"
                className="px-2 block w-full rounded-md border-0 py-3 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              onClick={resetPassword}
              className="pop my-3 flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 shadow"
            >
              {loading ? <Spin /> : "Reset Password"}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default ResetPassword;
