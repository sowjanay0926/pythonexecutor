import { NavLink } from "react-router-dom";

function NotFound() {
  return (
    <div className="not-found">
      <div>
        <h1>Page not found</h1>
        <p>The page you are looking for does not exist.</p>
        <NavLink className="button primary" to="/">
          Back to Home
        </NavLink>
      </div>
    </div>
  );
}

export default NotFound;
