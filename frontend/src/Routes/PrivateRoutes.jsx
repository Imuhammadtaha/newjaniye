import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";

import { Outlet } from "react-router-dom";

import axios from "axios";

import { Spin } from "antd";

export default function PrivateRoute() {
  const [ok, setOk] = useState(false);
  const { auth } = useAuth();

  useEffect(() => {
    const authCheck = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/v1/auth/user-auth`,
          { headers: { Authorization: `${auth.token}` } }
        );
        if (res?.data?.ok) {
          setOk(true);
        } else {
          setOk(false);
        }
      } catch (error) {
        console.log(error);
      }
    };
    if (auth?.token) authCheck();
  }, [auth?.token]);

  return ok ? (
    <Outlet />
  ) : (
    <>
      <div className="text-center flex justify-center items-center h-screen">
        <h1 className="pop text-2xl font-semibold flex justify-center items-center">
          <Spin />
        </h1>
      </div>
    </>
  );
}
