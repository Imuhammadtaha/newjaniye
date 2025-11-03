import { Route, Routes } from "react-router-dom";
import FeedPage from "./Pages/FeedPage";
import BlogDetail from "./Pages/BlogDetails";
import Login from "./Pages/Login";
import Signup from "./Pages/Signup";
import ContentDetail from "./Pages/ContentDetail";
import ProfilePage from "./Pages/user/ProfilePage";
import PrivateRoute from "./Routes/PrivateRoutes";
import AdminRoute from "./Routes/AdminRoutes";
import SendOTP from "./Pages/SendOTP";
import OTPSubmission from "./Pages/OTPSubmission";
import ResetPassword from "./Pages/ResetPassword";
import CreateBlog from "./Pages/user/CreateBlog";
import CreateMagzines from "./Pages/user/CreateMagzines";
import CreateBookReview from "./Pages/user/CreateBookReview";
import UploadStory from "./Pages/user/UploadStory";
import CreatePost from "./Pages/user/CreatePost";
import AskQuestion from "./Pages/user/AskQuestion";
import ManageBlog from "./Pages/user/ManageBlog";
import EditBlogForm from "./Pages/user/EditBlogForm";
import ManageMagzine from "./Pages/user/ManageMagzine";
import EditMagzineForm from "./Pages/user/EditMagzineForm";
import ManageBookReview from "./Pages/user/ManageBookReview";
import EditBookReviewForm from "./Pages/user/EditBookReviewForm";
import ManageStories from "./Pages/user/ManageStories";
import EditStoryForm from "./Pages/user/EditStoryForm";
import ManagePosts from "./Pages/user/ManagePosts";
import EditPostForm from "./Pages/user/EditPostForm";
import ManageProfile from "./Pages/admin/ManageProfile";
import AdminManageBlog from "./Pages/admin/ManageBlogs";
import AdminManageBookReview from "./Pages/admin/ManageBookReviews";
import AdminManageMagzine from "./Pages/admin/ManageMagzine";
import AdminManageStory from "./Pages/admin/ManageStory";
import AdminManageReports from "./Pages/admin/ManageReports";
import AdminManageQueries from "./Pages/admin/ManageQueries";
import AdminManagePost from "./Pages/admin/ManagePost";
import QueryDetail from "./Pages/QueryDetail";

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<FeedPage />} />
        <Route path="/detail" element={<BlogDetail />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/content-detail" element={<ContentDetail />} />
        <Route path="/query-detail" element={<QueryDetail />} />

        <Route
          path="/forgot-password/send/sendOTP/auth/verify/email"
          element={<SendOTP />}
        />
        <Route
          path="/forgot-password/send/sendOTP/auth/verify/otp"
          element={<OTPSubmission />}
        />
        <Route
          path="/forgot-password/send/sendOTP/auth/verify/otp-verified/reset/reset-password"
          element={<ResetPassword />}
        />

        {/* user DASHOBARD */}
        <Route path="/profile" element={<PrivateRoute />}>
          <Route path="user" element={<ProfilePage />} />
          <Route path="user/create/create-blog" element={<CreateBlog />} />
          <Route path="user/create/manage-blog" element={<ManageBlog />} />
          <Route path="user/create/edit-blog" element={<EditBlogForm />} />

          <Route
            path="user/create/create-magzine"
            element={<CreateMagzines />}
          />
          <Route
            path="user/create/manage-magzine"
            element={<ManageMagzine />}
          />

          <Route
            path="user/create/edit-magzine"
            element={<EditMagzineForm />}
          />

          <Route
            path="user/create/create-book-review"
            element={<CreateBookReview />}
          />
          <Route
            path="user/create/manage-book-review"
            element={<ManageBookReview />}
          />

          <Route
            path="user/create/edit-book-review-form"
            element={<EditBookReviewForm />}
          />

          <Route path="user/create/upload-story" element={<UploadStory />} />
          <Route path="user/create/manage-story" element={<ManageStories />} />
          <Route path="user/create/edit-story" element={<EditStoryForm />} />

          <Route path="user/create/create-post" element={<CreatePost />} />
          <Route path="user/create/manage-post" element={<ManagePosts />} />
          <Route path="user/create/edit-post" element={<EditPostForm />} />

          <Route path="user/create/ask-a-question" element={<AskQuestion />} />
        </Route>

        {/* ADMIN DASHBOARD */}

        <Route path="/profile" element={<AdminRoute />}>
          <Route path="admin" element={<ManageProfile />} />
          <Route path="admin/manage/blog" element={<AdminManageBlog />} />
          <Route
            path="admin/manage/book-review"
            element={<AdminManageBookReview />}
          />
          <Route path="admin/manage/magzine" element={<AdminManageMagzine />} />
          <Route path="admin/manage/story" element={<AdminManageStory />} />
          <Route path="admin/manage/reports" element={<AdminManageReports />} />
          <Route path="admin/manage/queries" element={<AdminManageQueries />} />
          <Route path="admin/manage/post" element={<AdminManagePost />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
