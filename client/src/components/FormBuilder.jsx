import {
  CheckCircle2,
  LoaderCircle,
  ClipboardList,
  Link2,
  Copy,
} from "lucide-react";

function FormBuilder({
  questions,
  formTitle,
  setFormTitle,
  formDescription,
  setFormDescription,
  collectName,
  setCollectName,
  collectEmail,
  setCollectEmail,
  shuffleQuestions,
  setShuffleQuestions,
  showScore,
  setShowScore,
  pointsPerQuestion,
  setPointsPerQuestion,
  requireAllQuestions,
  setRequireAllQuestions,
  googleStatus,
  busy,
  connectGoogle,
  createForm,
  createdForm,
  copyShareLink,
}) {
  return (
    <section className="panel">
      <div className="section-heading">
        <div className="step">
          <ClipboardList size={18} />
        </div>
        <div>
          <h2>Form generator</h2>
          <p>
            Turn the generated questions into a shareable quiz without
            generating questions again.
          </p>
        </div>
      </div>

      <div className="form-field">
        <label className="field-label" htmlFor="form-title">
          Form title
        </label>
        <input
          id="form-title"
          className="field"
          value={formTitle}
          onChange={(e) => setFormTitle(e.target.value)}
          placeholder="e.g. Air Law — Chapter 5 Quiz"
        />
      </div>

      <div className="form-field">
        <label className="field-label" htmlFor="form-description">
          Description / instructions
        </label>
        <textarea
          id="form-description"
          className="field field-textarea"
          value={formDescription}
          onChange={(e) => setFormDescription(e.target.value)}
          placeholder="Add instructions for respondents…"
        />
      </div>

      <div className="settings-grid">
        <label className="setting-option">
          <input
            type="checkbox"
            checked={collectName}
            onChange={(e) => setCollectName(e.target.checked)}
          />{" "}
          Collect respondent name
        </label>

        <label className="setting-option">
          <input
            type="checkbox"
            checked={collectEmail}
            onChange={(e) => setCollectEmail(e.target.checked)}
          />{" "}
          Collect email address
        </label>

        <label className="setting-option">
          <input
            type="checkbox"
            checked={shuffleQuestions}
            onChange={(e) => setShuffleQuestions(e.target.checked)}
          />{" "}
          Shuffle question order
        </label>

        <label className="setting-option">
          <input
            type="checkbox"
            checked={showScore}
            onChange={(e) => setShowScore(e.target.checked)}
          />{" "}
          Show score after submission (set in Google Forms)
        </label>

        <label className="setting-option">
          <input
            type="checkbox"
            checked={requireAllQuestions}
            onChange={(e) => setRequireAllQuestions(e.target.checked)}
          />{" "}
          Require answers to every question
        </label>
      </div>

      <div className="form-field">
        <label className="field-label" htmlFor="points-per-question">
          Points per question
        </label>
        <select
          id="points-per-question"
          className="field"
          value={pointsPerQuestion}
          onChange={(e) => setPointsPerQuestion(e.target.value)}
        >
          <option value="1">1 point</option>
          <option value="2">2 points</option>
          <option value="3">3 points</option>
          <option value="5">5 points</option>
          <option value="10">10 points</option>
        </select>
      </div>

      <p className="helper">
        Each question will be worth the selected points. Required-answer
        settings are applied to the real Google Form. Google controls
        score-release behavior; verify it in the form after creation.
      </p>

      <div className="google-connect-card">
        <div>
          <strong>Google account</strong>
          <p className="helper">
            {googleStatus.connected
              ? "Connected. New forms will be created in your Google account."
              : "Connect your Google account to create a real Google Form in Drive."}
          </p>
        </div>

        <button
          className={
            googleStatus.connected
              ? "button button-secondary"
              : "button button-primary"
          }
          onClick={connectGoogle}
          disabled={!!busy}
        >
          {googleStatus.connected ? "Reconnect Google" : "Connect Google"}
        </button>
      </div>

      {!googleStatus.configured && (
        <p className="helper warning">
          Google OAuth is not configured yet. Add the Google OAuth credentials
          listed in server/.env.example.
        </p>
      )}

      <div className="chapter-note">
        <CheckCircle2 size={17} />
        <span>
          <strong>{questions.length} questions ready.</strong> Existing
          generated questions, answers, and explanations are used. Creating the
          Google Form does not call AI again.
        </span>
      </div>

      <button
        className="button button-primary full"
        onClick={createForm}
        disabled={
          !questions.length ||
          !formTitle.trim() ||
          !googleStatus.connected ||
          !!busy
        }
      >
        {busy === "form" ? (
          <>
            <LoaderCircle className="spin" size={17} />
            Creating Google Form...
          </>
        ) : (
          <>
            <ClipboardList size={17} />
            Create Google Form
          </>
        )}
      </button>

      {createdForm && (
        <div className="share-panel">
          <div className="verified">
            <CheckCircle2 size={15} /> Google Form created
          </div>

          <p>
            Your quiz is now in Google Forms. Share the responder link, or open
            the form to edit it.
          </p>

          <div className="share-link">{createdForm.responderUrl}</div>

          <button className="button button-secondary" onClick={copyShareLink}>
            <Copy size={16} /> Copy responder link
          </button>

          <a
            className="button button-primary"
            href={createdForm.responderUrl}
            target="_blank"
            rel="noreferrer"
          >
            <Link2 size={16} /> Open responder form
          </a>

          <a
            className="button button-secondary"
            href={createdForm.editUrl}
            target="_blank"
            rel="noreferrer"
          >
            <ClipboardList size={16} /> Edit in Google Forms
          </a>

          <p className="helper">
            Google owns the form and responses. Anyone who can access the
            responder link according to your Google Form's sharing settings can
            submit it.
          </p>
        </div>
      )}
    </section>
  );
}

export default FormBuilder;
