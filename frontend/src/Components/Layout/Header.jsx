import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
} from "@headlessui/react";
import {
  Bars3Icon,
  BellIcon,
  XMarkIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { useAuth } from "../../hooks/useAuth";
import { FaUser } from "react-icons/fa";
import { MdOutlineCreateNewFolder } from "react-icons/md";
import { FaSignOutAlt } from "react-icons/fa";

const Header = () => {
  const { auth, clearAuth } = useAuth();
  //eslint-disable-next-line
  const [currentNav, setCurrentNav] = useState("New & Featured");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [expanded, setExpanded] = useState(false);

  const navigation = [
    { name: "Blogs", to: "/", currentNav },
    { name: "Magzines", to: "/men", currentNav },
    { name: "Book Reviews", to: "/women", currentNav },
    { name: "Stories", to: "/kids", currentNav },
    { name: "Ask Questions", to: "/jordan", currentNav },
    { name: "Report Bug", to: "/sale", currentNav },
  ];

  function classNames(...classes) {
    return classes.filter(Boolean).join(" ");
  }

  useEffect(() => {
    if (searchTerm.length > 1) {
      const timer = setTimeout(() => {
        fetchTitles(searchTerm);
      }, 100);
      return () => clearTimeout(timer);
    } else {
      setSearchResults([]);
    }
  }, [searchTerm]);

  const fetchTitles = async (keyword) => {
    try {
      const response = await axios.post(
        `http://localhost:5000/api/v1/search/search-filter/Artificial?keyword=${keyword}`
      );

      if (response?.data) {
        setSearchResults(response.data.titles);
      } else {
        console.error("NOT FETCHED");
      }
    } catch (error) {
      console.error("Error fetching titles:", error);
    }
  };

  const handleSearchChange = (e) => {
    const keyword = e.target.value;
    setSearchTerm(keyword);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    clearAuth();
  };

  return (
    <>
      <Disclosure as="nav" className="bg-slate-100 py-3">
        <div className="mx-auto max-w-full px-0 sm:px-0 lg:px-0">
          <div className="relative flex h-16 items-center justify-between">
            <div className="absolute inset-y-0 left-0 flex items-center sm:hidden">
              {/* Mobile menu button */}
              <DisclosureButton className="group relative inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white">
                <span className="absolute -inset-0.5" />
                <span className="sr-only">Open main menu</span>
                <Bars3Icon
                  aria-hidden="true"
                  className="block h-6 w-6 group-data-[open]:hidden"
                />
                <XMarkIcon
                  aria-hidden="true"
                  className="hidden h-6 w-6 group-data-[open]:block"
                />
              </DisclosureButton>
            </div>
            <div className="flex flex-1 items-center justify-center sm:items-stretch sm:justify-start">
              <motion.div
                initial={{ x: -100 }}
                animate={{ x: 0 }}
                transition={{ duration: 1 }}
                className="flex flex-shrink-0 items-center p-2 rounded-md"
              >
                <img
                  alt="Your Company"
                  src="/images/ye.png"
                  className={`h-20 w-auto ${
                    expanded ? "hidden" : "block"
                  } md:block`}
                />
              </motion.div>
              <div className="hidden sm:ml-6 sm:block flex items-center justify-center ">
                <motion.div
                  initial={{ y: -50 }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9 }}
                  className="flex space-x-6 items-center justify-center h-full"
                >
                  {navigation.map((item) => (
                    <a
                      key={item.name}
                      href={item.href}
                      aria-current={item.current ? "page" : undefined}
                      className={classNames(
                        item.current
                          ? "bg-gray-900 text-white"
                          : "text-lime-900 hover:text-blue-900 hover:cursor-pointer relative group",
                        "flex items-center justify-center h-12 rounded-md px-4 py-2 text-sm font-medium"
                      )}
                    >
                      {item.name}

                      <span className="absolute bottom-0 left-0 w-full h-0.5 rounded-xl bg-blue-900 scale-x-0 group-hover:scale-x-100 transform transition-transform duration-500 origin-left"></span>
                    </a>
                  ))}
                </motion.div>
              </div>
            </div>
            <motion.div
              initial={{ x: 100 }}
              animate={{ x: 0 }}
              transition={{ duration: 1 }}
              className="absolute inset-y-0 right-0 flex items-center pr-2 sm:static sm:inset-auto sm:ml-6 sm:pr-0"
            >
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className={`h-8 ${
                    expanded ? "w-full" : "w-0"
                  } rounded-full pl-8 pr-2 py-1 ${
                    expanded ? "bg-white" : "bg-transparent"
                  }`}
                  placeholder="Search"
                />
                <MagnifyingGlassIcon
                  onClick={() => setExpanded(!expanded)}
                  className="cursor-pointer h-5 w-5 text-blue-900 absolute left-2 top-1/2 transform -translate-y-1/2"
                />

                {searchResults.length > 0 && (
                  <div className="absolute left-0 mt-2 w-full bg-white shadow-lg z-50 rounded-md">
                    <ul className="divide-y divide-gray-200">
                      {searchResults.map((result, index) => (
                        <li key={index} className="p-2 hover:bg-green-600">
                          <a
                            href={`/content/${result.id}`}
                            className="block text-gray-900"
                          >
                            {result}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <button
                type="button"
                className="relative rounded-full bg-geen-100 p-1 text-blue-900 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-800"
              >
                <span className="absolute -inset-1.5" />
                <span className="sr-only">View notifications</span>
                <BellIcon aria-hidden="true" className="h-6 w-6" />
              </button>

              {/* Profile dropdown */}
              <Menu as="div" className="relative ml-3">
                <div>
                  <MenuButton className="relative flex rounded-full bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-800">
                    <span className="absolute -inset-1.5" />
                    <span className="sr-only">Open user menu</span>
                    <img
                      alt=""
                      src={`${
                        auth && auth.token
                          ? `${auth.user.imageURL}`
                          : `https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnSA1zygA3rubv-VK0DrVcQ02Po79kJhXo_A&s`
                      }`}
                      className="h-8 w-8 rounded-full"
                    />
                  </MenuButton>
                </div>
                {auth.token && auth.user ? (
                  auth.user.role === "Authenticated-User" ? (
                    <>
                      <MenuItems
                        transition
                        className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 transition focus:outline-none data-[closed]:scale-95 data-[closed]:transform data-[closed]:opacity-0 data-[enter]:duration-100 data-[leave]:duration-75 data-[enter]:ease-out data-[leave]:ease-in"
                      >
                        <MenuItem>
                          <a
                            href={`/profile/user`}
                            className="block px-4 py-2 text-sm text-gray-700 data-[focus]:bg-gray-100 pop"
                          >
                            <div className="flex items-center hover:text-cyan-600">
                              <FaUser className="me-2 hover:bg-blue-100" /> Your
                              Profile
                            </div>
                          </a>
                        </MenuItem>
                        <MenuItem>
                          <a
                            href="/profile/user/create/create-blog"
                            className="block px-4 py-2 text-sm text-gray-700 data-[focus]:bg-gray-100 pop"
                          >
                            <div className="flex items-center hover:text-cyan-600">
                              <MdOutlineCreateNewFolder className="me-2" />{" "}
                              Create
                            </div>
                          </a>
                        </MenuItem>
                        <MenuItem>
                          <a
                            href="#"
                            onClick={handleLogout}
                            className="block px-4 py-2 text-sm text-gray-700 data-[focus]:bg-gray-100 pop"
                          >
                            <div className="flex items-center hover:text-red-600">
                              <FaSignOutAlt className="me-2" /> Sign Out
                            </div>
                          </a>
                        </MenuItem>
                      </MenuItems>
                    </>
                  ) : auth.user.role === "Admin-user" ? (
                    <>
                      <MenuItems
                        transition
                        className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 transition focus:outline-none data-[closed]:scale-95 data-[closed]:transform data-[closed]:opacity-0 data-[enter]:duration-100 data-[leave]:duration-75 data-[enter]:ease-out data-[leave]:ease-in"
                      >
                        <MenuItem>
                          <a
                            href={`/profile/admin`}
                            className="block px-4 py-2 text-sm text-gray-700 data-[focus]:bg-gray-100 pop"
                          >
                            <div className="flex items-center hover:text-cyan-600">
                              <FaUser className="me-2 hover:bg-blue-100" />{" "}
                              Manage Profile
                            </div>
                          </a>
                        </MenuItem>
                        <MenuItem>
                          <a
                            href="/profile/user/create/create-blog"
                            className="block px-4 py-2 text-sm text-gray-700 data-[focus]:bg-gray-100 pop"
                          >
                            <div className="flex items-center hover:text-cyan-600">
                              <MdOutlineCreateNewFolder className="me-2" />{" "}
                              Create
                            </div>
                          </a>
                        </MenuItem>
                        <MenuItem>
                          <a
                            href="#"
                            onClick={handleLogout}
                            className="block px-4 py-2 text-sm text-gray-700 data-[focus]:bg-gray-100 pop"
                          >
                            <div className="flex items-center hover:text-red-600">
                              <FaSignOutAlt className="me-2" /> Sign Out
                            </div>
                          </a>
                        </MenuItem>
                      </MenuItems>
                    </>
                  ) : (
                    <>
                      <h1>Unknown User</h1>
                    </>
                  )
                ) : (
                  <>
                    <MenuItems
                      transition
                      className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 transition focus:outline-none data-[closed]:scale-95 data-[closed]:transform data-[closed]:opacity-0 data-[enter]:duration-100 data-[leave]:duration-75 data-[enter]:ease-out data-[leave]:ease-in"
                    >
                      <MenuItem>
                        <a
                          href="/signup"
                          className="block px-4 py-2 text-sm text-gray-700 data-[focus]:bg-gray-100"
                        >
                          Sign Up
                        </a>
                      </MenuItem>
                      <MenuItem>
                        <a
                          href="/login"
                          className="block px-4 py-2 text-sm text-gray-700 data-[focus]:bg-gray-100"
                        >
                          Login
                        </a>
                      </MenuItem>
                    </MenuItems>
                  </>
                )}
              </Menu>
            </motion.div>
          </div>
        </div>

        <DisclosurePanel className="sm:hidden">
          <div className="space-y-1 px-2 pb-3 pt-2">
            {navigation.map((item) => (
              <DisclosureButton
                key={item.name}
                as="a"
                href={item.href}
                aria-current={item.current ? "page" : undefined}
                className={classNames(
                  item.current
                    ? "bg-gray-900 text-white"
                    : "text-gray-700 hover:bg-gray-700 hover:text-white",
                  "block rounded-md px-3 py-2 text-base font-medium"
                )}
              >
                {item.name}
              </DisclosureButton>
            ))}
          </div>
        </DisclosurePanel>
      </Disclosure>

      {/* NAVBAR END */}
    </>
  );
};

export default Header;
