import { Route, Routes } from "react-router";
import MainLayout from "../layouts/MainLayout";
import HomePage from "../pages/home/HomePage";
import LoginPage from "../pages/login/LoginPage";
import RegisterPage from "../pages/register/RegisterPage";
import BookDetailPage from "../pages/book/BookDetailPage";
import BookListPage from "../pages/book/BookListPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="book/:slug" element={<BookDetailPage />} />
        <Route path="books-list" element={<BookListPage />} />
      </Route>
    </Routes>
  );
}
