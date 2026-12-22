import { BookOpen, LoaderCircle, Sparkles } from "lucide-react";

function TestSettings({
  analysis,
  chapterNumber,
  onChapterChange,
  count,
  setCount,
  difficulty,
  setDifficulty,
  questionType,
  setQuestionType,
  selectedChapter,
  busy,
  file,
  onPreview,
  onGenerate,
}) {
  const isBusy = Boolean(busy);

  return (
    <section className="panel">
      <div className="section-heading">
        <div className="step">02</div>
        <div>
          <h2>Build your test</h2>
          <p>Choose a detected chapter and settings.</p>
        </div>
      </div>

      <label className="field-label" htmlFor="chapter-select">
        Detected chapter
      </label>

      <select
        id="chapter-select"
        className="field"
        value={chapterNumber}
        disabled={!analysis?.chapters?.length || isBusy}
        onChange={(e) => onChapterChange(e.target.value)}
      >
        {!analysis?.chapters?.length && (
          <option value="">
            {busy === "analyze" ? "Analyzing PDF…" : "Upload a PDF first"}
          </option>
        )}

        {analysis?.chapters?.map((c, i) => (
          <option key={`${c.number}-${c.title}-${i}`} value={c.number}>
            Chapter {c.number} — {c.title} (PDF page {c.startPage})
          </option>
        ))}
      </select>

      <div className="two-fields">
        <div>
          <label className="field-label" htmlFor="question-count">
            Question count
          </label>
          <select
            id="question-count"
            className="field"
            value={count}
            disabled={isBusy}
            onChange={(e) => setCount(e.target.value)}
          >
            {[5, 10, 15, 20, 30].map((n) => (
              <option key={n} value={n}>
                {n} questions
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label" htmlFor="difficulty">
            Difficulty
          </label>
          <select
            id="difficulty"
            className="field"
            value={difficulty}
            disabled={isBusy}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="mixed">Mixed</option>
          </select>
        </div>
      </div>

      <div className="form-field question-type-field">
        <label className="field-label" htmlFor="question-type">
          Question type
        </label>
        <select
          id="question-type"
          className="field"
          value={questionType}
          disabled={isBusy}
          onChange={(e) => setQuestionType(e.target.value)}
        >
          <option value="theory">Theory only</option>
          <option value="numerical">Numerical only</option>
          <option value="mixed">Mixed theory + numerical</option>
        </select>
      </div>

      <div className="chapter-note">
        <BookOpen size={17} />
        <span>
          {selectedChapter ? (
            <>
              <strong>Selected:</strong> {selectedChapter.title}
            </>
          ) : (
            "Select a chapter after analyzing the PDF."
          )}
        </span>
      </div>

      <button
        type="button"
        className="button button-primary full"
        onClick={onPreview}
        disabled={!selectedChapter || !file || isBusy}
      >
        {busy === "preview" ? (
          <>
            <LoaderCircle className="spin" size={17} />
            Preparing chapter preview…
          </>
        ) : (
          <>
            <BookOpen size={17} />
            Preview chapter content
          </>
        )}
      </button>

      <button
        type="button"
        className="button button-ai full"
        onClick={onGenerate}
        disabled={!selectedChapter || !analysis || isBusy}
      >
        {busy === "generate" ? (
          <>
            <LoaderCircle className="spin" size={17} />
            Generating questions…
          </>
        ) : (
          <>
            <Sparkles size={17} />
            Generate questions
          </>
        )}
      </button>
      {busy === "generate" && (
        <div className="generation-status">
          <div className="generation-status-heading">
            <LoaderCircle className="spin" size={20} />
            <div>
              <strong>Creating your practice questions</strong>
              <span>
                AI is preparing questions based on the selected chapter. This
                may take a moment.
              </span>
            </div>
          </div>

          <div className="generation-progress">
            <div className="generation-progress-bar" />
          </div>
        </div>
      )}
    </section>
  );
}

export default TestSettings;
