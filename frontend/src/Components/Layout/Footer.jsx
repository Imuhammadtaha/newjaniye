import { motion } from "framer-motion";

const Footer = () => {
  return (
    <>
      <footer className="bg-gray-100 text-gray-900 py-12">
        <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 px-6 items-center">
          {/* Logo Section */}
          <div className="flex flex-col items-start">
            <img
              src="/images/ye.png"
              alt="newJaniye"
              className="h-28 w-auto mb-4"
            />
            <p className="text-gray-700 text-md leading-relaxed mb-4 pop">
              newJaniye – Your platform for sharing knowledge, asking questions,
              and connecting with others.
            </p>
            <p className="text-gray-500 text-sm pop">
              © 2024 newJaniye. All rights reserved.
            </p>
          </div>

          {/* Quick Links Section */}
          <div className="flex flex-col justify-center">
            <h3 className="text-md font-semibold mb-4 text-indigo-600 pop">
              Quick Links
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="#"
                  className="text-gray-700 hover:text-indigo-600 transition duration-300 pop"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-700 hover:text-indigo-600 transition duration-300 pop"
                >
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-700 hover:text-indigo-600 transition duration-300 pop"
                >
                  Contact Us
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-700 hover:text-indigo-600 transition duration-300 pop"
                >
                  Terms of Service
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-700 hover:text-indigo-600 transition duration-300 pop"
                >
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Social Media & Newsletter Section */}
          <div className="flex flex-col justify-center">
            <h3 className="text-xl font-semibold mb-4 text-indigo-600 pop">
              Stay Connected
            </h3>
            <div className="flex space-x-4 mb-6">
              {/* Social Media Icons */}
              <a
                href="#"
                className="bg-indigo-600 p-3 rounded-full hover:bg-indigo-500 transition duration-300"
              >
                <motion.i
                  initial={{ scale: 1 }}
                  whileHover={{ scale: 1.2 }} // Scale up on hover
                  whileTap={{ scale: 0.9 }} // Scale down on tap
                  transition={{ type: "spring", stiffness: 300 }}
                  className="fa-brands fa-twitter h-6 w-6 flex items-center justify-center text-white"
                />
              </a>
              <a
                href="#"
                className="bg-indigo-600 p-3 rounded-full hover:bg-indigo-500 transition duration-300"
              >
                <motion.i
                  initial={{ scale: 1 }}
                  whileHover={{ scale: 1.2 }} // Scale up on hover
                  whileTap={{ scale: 0.9 }} // Scale down on tap
                  transition={{ type: "spring", stiffness: 300 }}
                  className="fa-brands fa-linkedin-in h-6 w-6 flex items-center justify-center text-white"
                />
              </a>
              <a
                href="#"
                className="bg-indigo-600 p-3 rounded-full hover:bg-indigo-500 transition duration-300"
              >
                <motion.i
                  initial={{ scale: 1 }}
                  whileHover={{ scale: 1.2 }} // Scale up on hover
                  whileTap={{ scale: 0.9 }} // Scale down on tap
                  transition={{ type: "spring", stiffness: 300 }}
                  className="fa-brands fa-youtube h-6 w-6 flex items-center justify-center text-white"
                />
              </a>
              <a
                href="#"
                className="bg-indigo-600 p-3 rounded-full hover:bg-indigo-500 transition duration-300 "
              >
                <motion.i
                  initial={{ scale: 1 }}
                  whileHover={{ scale: 1.2 }} // Scale up on hover
                  whileTap={{ scale: 0.9 }} // Scale down on tap
                  transition={{ type: "spring", stiffness: 300 }}
                  className="fa-brands fa-pinterest-p h-6 w-6 flex items-center justify-center text-white"
                />
              </a>
            </div>
            {/* Newsletter Subscription */}
            <form className="flex flex-col space-y-3">
              <label
                htmlFor="newsletter"
                className="text-lg font-medium text-gray-700 pop"
              >
                Subscribe to our Newsletter
              </label>
              <input
                type="email"
                id="newsletter"
                placeholder="Enter your email"
                className="pop px-4 py-3 text-gray-900 rounded-lg border-2 border-gray-300 focus:ring-2 focus:ring-indigo-500"
              />
              <button className="pop bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-500 transition duration-300">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
