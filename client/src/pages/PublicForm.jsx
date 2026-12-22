import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, LoaderCircle } from "lucide-react";
import Brand from "../components/Brand";
import { API, apiRequest } from "../services/api";

function PublicForm({ formId }) {
  const [form, setForm] = useState(null);
  const [answers, setAnswers] = useState({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadForm() {
      setLoading(true);
      setError("");

      try {
        const data = await apiRequest(`${API}/api/forms/${formId}`);

        if (!cancelled) {
          setForm(data);
        }
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadForm();

    return () => {
      cancelled = true;
    };
  }, [formId]);

  const questions = form?.questions || [];
  const settings = form?.settings || {};

  const unansweredCount = questions.filter((q) => !answers[q.id]).length;

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const missingName = settings.collectName && !name.trim();

  const missingEmail = settings.collectEmail && !validEmail;

  const missingAnswers =
    settings.requireAllQuestions !== false && unansweredCount > 0;

  const canSubmit =
    questions.length > 0 &&
    !missingName &&
    !missingEmail &&
    !missingAnswers &&
    !busy;

  async function submitForm() {
    if (!canSubmit) {
      if (missingName) {
        setError("Please enter your name.");
      } else if (missingEmail) {
        setError("Please enter a valid email address.");
      } else if (missingAnswers) {
        setError("Please answer every question before submitting.");
      }
      return;
    }

    setBusy(true);
    setError("");

    try {
      const data = await apiRequest(`${API}/api/forms/${formId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, name, email }),
      });

      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <div className="app-shell">
        <header className="topbar">
          <Brand />
        </header>

        <main className="main">
          <section className="panel result-panel">
            <div className="verified">
              <CheckCircle2 size={16} />
              Response submitted
            </div>

            <h1 className="public-title">Thank you for submitting!</h1>

            {result.showScore && (
              <p className="public-description">
                Your score:{" "}
                <strong>
                  {result.score}/{result.total}
                </strong>
              </p>
            )}

            <p className="helper">Your response has been saved.</p>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <Brand />
        <span className="top-pill">Form response</span>
      </header>

      <main className="main public-main">
        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {loading ? (
          <section className="panel">
            <div className="chapter-note">
              <LoaderCircle className="spin" size={18} />
              Loading form...
            </div>
          </section>
        ) : !form ? (
          <section className="panel">
            <h1 className="public-title">Form unavailable</h1>
            <p className="public-description">
              This form does not exist or is no longer available.
            </p>
          </section>
        ) : (
          <>
            <section className="panel">
              <div className="eyebrow">AVIATIONLAB FORM</div>

              <h1 className="public-title">{form.title}</h1>

              {form.description && (
                <p className="public-description">{form.description}</p>
              )}

              {form.source?.chapterTitle && (
                <p className="helper">Source: {form.source.chapterTitle}</p>
              )}
            </section>

            <section className="panel result-panel">
              {settings.collectName && (
                <div className="form-field">
                  <label className="field-label" htmlFor="respondent-name">
                    Your name *
                  </label>
                  <input
                    id="respondent-name"
                    className="field"
                    value={name}
                    required
                    maxLength={200}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                  />
                </div>
              )}

              {settings.collectEmail && (
                <div className="form-field">
                  <label className="field-label" htmlFor="respondent-email">
                    Email address *
                  </label>
                  <input
                    id="respondent-email"
                    className="field"
                    type="email"
                    value={email}
                    required
                    maxLength={320}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                  />
                </div>
              )}

              {questions.map((q, i) => (
                <article className="question" key={q.id || i}>
                  <div className="question-number">
                    QUESTION {String(i + 1).padStart(2, "0")}
                  </div>

                  <h3>{q.question}</h3>

                  <div className="options">
                    {(q.options || []).map((option, j) => {
                      const letter = String.fromCharCode(65 + j);

                      return (
                        <button
                          type="button"
                          key={letter}
                          className={`option ${
                            answers[q.id] === letter ? "selected" : ""
                          }`}
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [q.id]: letter,
                            }))
                          }
                          aria-pressed={answers[q.id] === letter}
                        >
                          <span>{letter}</span>
                          {String(option).replace(/^[A-Z][.)]\s*/i, "")}
                        </button>
                      );
                    })}
                  </div>
                </article>
              ))}

              {settings.requireAllQuestions !== false && (
                <p className="helper">
                  {unansweredCount > 0
                    ? `${unansweredCount} question(s) remaining.`
                    : "All questions answered."}
                </p>
              )}

              <button
                type="button"
                className="button button-primary full"
                disabled={!canSubmit}
                onClick={submitForm}
              >
                {busy ? (
                  <>
                    <LoaderCircle className="spin" size={17} />
                    Submitting responses...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={17} />
                    Submit responses
                  </>
                )}
              </button>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default PublicForm;
