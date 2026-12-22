import Brand from "./Brand";

function Header() {
  return (
    <header className="topbar">
      <Brand />
      <span className="top-pill">
        <span className="live-dot" />
        Personal study workspace
      </span>
    </header>
  );
}

export default Header;
