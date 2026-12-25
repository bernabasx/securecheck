import { Link, useNavigate } from "react-router-dom";

export default function Nav() {
  const navigate = useNavigate();
  const loggedIn = Boolean(localStorage.getItem("sc_token"));

  function logOut() {
    localStorage.removeItem("sc_token");
    navigate("/login");
  }

  return (
    <header className="nav">
      <Link to="/" className="nav-brand">
        SecureCheck<span className="nav-brand-dot">_</span>
      </Link>
      {loggedIn && (
        <button className="nav-logout" onClick={logOut}>
          Log out
        </button>
      )}
    </header>
  );
}
