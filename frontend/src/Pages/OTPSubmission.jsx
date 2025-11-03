import { useState } from "react";
import Layout from "../Components/Layout/Layout";
import { Input, Form, Spin } from "antd";
import toast from "react-hot-toast";
import axios from "axios";
import { useNavigate } from "react-router-dom";
const OTPSubmission = () => {
  const navigate = useNavigate();

  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const [email, setEmail] = useState("");

  const onFinish = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.post(
        `http://localhost:5000/api/v1/auth/forgot-password/verify-otp`,
        { otp: Number(otp), email },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (res?.data?.success) {
        toast.success("Otp Verified");
        navigate(
          `/forgot-password/send/sendOTP/auth/verify/otp-verified/reset/reset-password/?email=${email}`
        );
      } else {
        toast.error("Wrong OTP");
        navigate("/forgot-password/send/sendOTP/auth/verify/email");
      }
    } catch (error) {
      console.log(error);
      toast.error(`${error.response.data.message}`);
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="w-full max-w-sm p-6 bg-white shadow-lg rounded-lg">
          <div className="w-full flex items-center text-center justify-center">
            <img
              src="/images/ye.png"
              alt=""
              className="h-auto w-20 hidden md:block "
            />
          </div>
          <h2 className="text-2xl  text-center mb-6 text-gray-900 cursive font-bold">
            OTP Verification
          </h2>

          <Form form={form} onFinish={onFinish} className="space-y-4">
            <Form.Item
              name="otp"
              rules={[
                { required: true, message: "Please input your OTP!" },
                { len: 6, message: "OTP must be 6 digits!" },
              ]}
            >
              <Input
                maxLength={6}
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value);
                }}
                className="otp-input p-3 text-lg text-center tracking-widest"
              />
            </Form.Item>

            <div className="col-span-full">
              <div className="mt-2">
                <input
                  id="street-address"
                  name="street-address"
                  type="text"
                  disabled={loading}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Re-enter your email"
                  autoComplete="street-address"
                  className="px-2 block w-full pop rounded-md border-0 py-3 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                />
              </div>
            </div>

            <button
              type="submit"
              onClick={onFinish}
              className="pop my-3 flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 shadow"
            >
              {loading ? <Spin /> : "Verify OTP"}
            </button>
          </Form>
        </div>
      </div>
    </Layout>
  );
};

export default OTPSubmission;
