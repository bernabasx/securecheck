import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import DomainDetail from "./pages/DomainDetail.jsx";
import Nav from "./components/Nav.jsx";

function isLoggedIn() {
  return Boolean(localStorage.getItem("sc_token"));
}

function PrivateRoute({ children }) {
  return isLoggedIn() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <>
      <Nav />
      <main className="page">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/domains/:id"
            element={
              <PrivateRoute>
                <DomainDetail />
              </PrivateRoute>
            }
          />
        </Routes>
      </main>
    </>
  );
}
