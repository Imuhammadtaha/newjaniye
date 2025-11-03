import Layout from "../../Components/Layout/Layout";
import AdminMenu from "../../Components/Layout/AdminMenu";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { useAuth } from "../../hooks/useAuth";
import { Card } from "antd";

const ManageReports = () => {
  const { auth } = useAuth();
  const [reports, setReports] = useState([]);

  useEffect(() => {
    const fetchAllReportsForAdmin = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/v1/admin/get-all-reports",
          { headers: { Authorization: `${auth.token}` } }
        );
        if (res.status === 200) {
          setReports(res.data.reports);
        }
      } catch (error) {
        console.log(error);
        toast.error(error.response.data.message || "Unknown Error");
      }
    };
    fetchAllReportsForAdmin();
  }, [auth.token]);

  return (
    <Layout>
      <div className="w-full flex">
        <div className="w-1/4">
          <AdminMenu />
        </div>
        <div className="w-3/4 max-h-[calc(100vh)] overflow-y-auto p-8">
          <h1 className="inter text-2xl font-bold mb-4 text-gray-800">
            Manage Reports
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {reports.map((report) => (
              <Card
                key={report._id}
                className="relative shadow-xl rounded-lg hover:shadow-2xl transform hover:-translate-y-2 transition-transform duration-300 bg-white border border-gray-300"
                title={
                  <span className="text-xs font-semibold text-gray-800 inter">
                    Report: {report.contentDetails.title}
                  </span>
                }
                style={{
                  padding: "20px",
                }}
              >
                <div className="p-4 text-gray-700 space-y-4">
                  <p>
                    <strong className="text-gray-600 inter">
                      Reported By:
                    </strong>
                    {report.reportedBy.name}
                  </p>
                  <p className="pop">
                    <strong className="text-gray-600 inter">Message:</strong>
                    {report.message}
                  </p>
                  <p style={{ fontFamily: "sans-serif" }}>
                    <strong className="text-gray-600 inter">Date:</strong>
                    {new Date(report.date).toLocaleString()}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ManageReports;
