import { NavLink } from "react-router-dom";

function Header() {
  return (
    <header className="app-header">

      <h2>React Learning App</h2>

      <nav className="navigation">

        <NavLink to="/" end>
          Home
        </NavLink>

        <NavLink to="/about">
          About
        </NavLink>

      </nav>

    </header>
  );
}

export default Header;