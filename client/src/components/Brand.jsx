import { Plane } from "lucide-react";

function Brand() {
  return (
    <a className="brand" href="/">
      <span className="brand-icon">
        <Plane size={20} />
      </span>
      <span>
        AVIATION<span className="brand-light">LAB</span>
        <small>EXAM PREPARATION</small>
      </span>
    </a>
  );
}

export default Brand;
