import { NavLink } from "react-router-dom";
import {
  FaUser,
  FaBox,
  FaClipboardList,
  FaCartPlus,
  FaImages,
} from "react-icons/fa";
import { Menu } from "antd";

const UserMenu = () => {
  return (
    <div className="w-full p-5">
      <Menu
        mode="inline"
        className="bg-white shadow-lg rounded-lg"
        defaultSelectedKeys={["/dashboard/admin"]}
      >
        <Menu.Item
          key="/dashboard/admin/banner"
          icon={<FaImages />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/admin/manage/blog"
            className="text-sm font-medium inter"
          >
            Blog Settings
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/profile/admin/create/create-blog"
          icon={<FaUser />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/admin/manage/book-review"
            className="text-base font-medium inter inter text-sm"
          >
            Book Review Settings
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/dashboard/admin/orders"
          icon={<FaClipboardList />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/admin/manage/magzine"
            className="text-base font-medium inter text-sm"
          >
            Magzine Settings
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/dashboard/admin/products"
          icon={<FaBox />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/admin/manage/story"
            className="text-base font-medium inter text-sm"
          >
            Story Settings
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/dashboard/admin/create-product"
          icon={<FaCartPlus />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/admin/manage/reports"
            className="text-base font-medium inter text-sm"
          >
            Manage Reports
          </NavLink>
        </Menu.Item>
        <Menu.Item
          key="/dashboard/admin/create-product"
          icon={<FaCartPlus />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/admin/manage/queries"
            className="text-base font-medium inter text-sm"
          >
            Manage Queries
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/dashboard/admin/"
          icon={<FaCartPlus />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/admin/manage/post"
            className="text-base font-medium inter text-sm"
          >
            Manage Post
          </NavLink>
        </Menu.Item>
      </Menu>
    </div>
  );
};

export default UserMenu;
