import { NavLink } from "react-router-dom";
import {
  FaUser,
  FaBox,
  FaTag,
  FaClipboardList,
  FaCartPlus,
  FaCubes,
  FaTags,
  FaListAlt,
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
            to="/profile/user/create/ask-a-question"
            className="text-base font-medium inter"
          >
            Ask a Question
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/profile/user/create/create-blog"
          icon={<FaUser />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/user/create/create-blog"
            className="text-base font-medium inter inter text-sm"
          >
            Create Blog
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/dashboard/admin/orders"
          icon={<FaClipboardList />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/user/create/manage-blog"
            className="text-base font-medium inter text-sm"
          >
            Manage Blog
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/dashboard/admin/products"
          icon={<FaBox />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/user/create/create-magzine"
            className="text-base font-medium inter text-sm"
          >
            Create Magzine
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/dashboard/admin/create-product"
          icon={<FaCartPlus />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/user/create/manage-magzine"
            className="text-base font-medium inter text-sm"
          >
            Manage Magzines
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/dashboard/admin/category"
          icon={<FaListAlt />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/user/create/create-book-review"
            className="text-base font-medium inter text-sm"
          >
            Create Book Review
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/dashboard/admin/create-category"
          icon={<FaTags />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/user/create/manage-book-review"
            className="text-base font-medium inter text-sm"
          >
            Manage Book Reviews
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/dashboard/admin/coupons"
          icon={<FaTag />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/user/create/upload-story"
            className="text-base font-medium inter text-sm"
          >
            Upload Story
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/dashboard/admin/inventory"
          icon={<FaCubes />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/user/create/manage-story"
            className="text-base font-medium inter text-sm"
          >
            Manage Stories
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/dashboard/admin/banner"
          icon={<FaImages />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/user/create/create-post"
            className="text-base font-medium inter text-sm"
          >
            Create Post
          </NavLink>
        </Menu.Item>

        <Menu.Item
          key="/dashboard/admin/banner"
          icon={<FaImages />}
          className="text-gray-700 hover:bg-blue-100"
        >
          <NavLink
            to="/profile/user/create/manage-post"
            className="text-base font-medium inter text-sm"
          >
            Manage Posts
          </NavLink>
        </Menu.Item>
      </Menu>
    </div>
  );
};

export default UserMenu;
