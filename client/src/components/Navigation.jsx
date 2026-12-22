import { BookOpen, ClipboardList } from "lucide-react";

function Navigation({ activeTab, setActiveTab, questionCount }) {
  return (
    <nav className="app-nav" aria-label="Exam workspace">
      <button
        type="button"
        className={activeTab === "practice" ? "nav-item active" : "nav-item"}
        onClick={() => setActiveTab("practice")}
        aria-current={activeTab === "practice" ? "page" : undefined}
      >
        <BookOpen size={16} />
        Real-time practice
      </button>

      <button
        type="button"
        className={activeTab === "form" ? "nav-item active" : "nav-item"}
        onClick={() => setActiveTab("form")}
        disabled={!questionCount}
        aria-current={activeTab === "form" ? "page" : undefined}
      >
        <ClipboardList size={16} />
        Form generator
        {questionCount > 0 && <span>{questionCount}</span>}
      </button>
    </nav>
  );
}

export default Navigation;
