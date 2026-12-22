import { Route, Routes } from "react-router";
import MainLayout from "../layouts/MainLayout";
import HomePage from "../pages/home/HomePage";
import LoginPage from "../pages/login/LoginPage";
import RegisterPage from "../pages/register/RegisterPage";
import BookDetailPage from "../pages/book/BookDetailPage";
import BookListPage from "../pages/book/BookListPage";
import ForgotPasswordPage from "../pages/forgot-password/ForgotPasswordPage";
import ResetPasswordPage from "../pages/reset_password/ResetPasswordPage";
import CartPage from "../pages/cart/CartPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="book/:slug" element={<BookDetailPage />} />
        <Route path="books-list" element={<BookListPage />} />
        <Route path="cart" element={<CartPage />} />
      </Route>
    </Routes>
  );
}
