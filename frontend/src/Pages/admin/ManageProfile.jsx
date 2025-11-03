import Layout from "../../Components/Layout/Layout";
import AdminMenu from "../../Components/Layout/AdminMenu";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const ManageProfile = () => {
  const data = [
    { month: "Jan", users: 30, posts: 10 },
    { month: "Feb", users: 45, posts: 20 },
    { month: "Mar", users: 60, posts: 30 },
    { month: "Apr", users: 80, posts: 40 },
    { month: "May", users: 100, posts: 50 },
    { month: "Jun", users: 120, posts: 60 },
  ];

  return (
    <Layout>
      <div className="w-full flex">
        <div className="w-1/4">
          <AdminMenu />
        </div>
        <div className="w-3/4 max-h-[calc(100vh)] overflow-y-auto">
          <div style={{ width: "100%", height: "100%" }}>
            <h2 className="inter font-medium my-3 text-center">App Progress</h2>
            <ResponsiveContainer>
              <LineChart
                width={500}
                height={300}
                data={data}
                margin={{
                  top: 5,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="#8884d8"
                  activeDot={{ r: 8 }}
                />
                <Line type="monotone" dataKey="posts" stroke="#82ca9d" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ManageProfile;
