import {
  BookOpen,
  FileText,
  Layers,
  LoaderCircle,
  Sparkles,
} from "lucide-react";

function TestSettings({
  analysis,
  sourceMode,
  onSourceModeChange,
  selectedChapterNumbers,
  selectedChapters,
  onSelectedChaptersChange,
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
  const hasChapters = Boolean(analysis?.chapters?.length);

  const canUseSource =
    sourceMode === "all"
      ? hasChapters
      : sourceMode === "single"
        ? Boolean(selectedChapter)
        : sourceMode === "multiple"
          ? selectedChapterNumbers.length > 0
          : false;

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

      <div className="form-field source-field">
        <label className="field-label">Question source</label>
        <p className="field-hint">
          Choose which part of the book should be used.
        </p>

        <div className="source-options">
          {[
            {
              value: "all",
              title: "Entire book",
              description: "Use all detected chapters",
              icon: "BookOpen",
            },
            {
              value: "single",
              title: "Single chapter",
              description: "Choose one chapter",
              icon: "FileText",
            },
            {
              value: "multiple",
              title: "Multiple chapters",
              description: "Choose specific chapters",
              icon: "Layers",
            },
          ].map((option) => {
            const Icon =
              option.icon === "BookOpen"
                ? BookOpen
                : option.icon === "FileText"
                  ? FileText
                  : Layers;

            return (
              <button
                key={option.value}
                type="button"
                className={`source-option ${
                  sourceMode === option.value ? "active" : ""
                }`}
                // disabled={!canUseSource || !file || isBusy}
                disabled={!hasChapters || isBusy}
                onClick={() => onSourceModeChange(option.value)}
              >
                <Icon size={19} />
                <span>
                  <strong>{option.title}</strong>
                  <small>{option.description}</small>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {sourceMode === "single" && (
        <div className="form-field">
          <label className="field-label" htmlFor="chapter-select">
            Select chapter
          </label>

          <select
            id="chapter-select"
            className="field"
            value={chapterNumber}
            disabled={!hasChapters || isBusy}
            onChange={(e) => onChapterChange(e.target.value)}
          >
            {analysis?.chapters?.map((chapter) => (
              <option key={chapter.number} value={chapter.number}>
                Chapter {chapter.number} — {chapter.title} (Pages{" "}
                {/* {chapter.startPage}–{chapter.endPage || "?"}) */}
              </option>
            ))}
          </select>
        </div>
      )}

      {sourceMode === "multiple" && (
        <div className="form-field">
          <label className="field-label">Select chapters</label>

          <div className="chapter-checklist">
            {analysis?.chapters?.map((chapter) => {
              const chapterValue = String(chapter.number);
              const checked = selectedChapterNumbers.includes(chapterValue);

              return (
                <label
                  key={chapter.number}
                  className={`chapter-check-item ${checked ? "selected" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={isBusy}
                    onChange={(e) =>
                      onSelectedChaptersChange(chapterValue, e.target.checked)
                    }
                  />

                  <span className="chapter-check-content">
                    <strong>
                      Chapter {chapter.number} — {chapter.title}
                    </strong>
                    {/* <small>
                      PDF pages {chapter.startPage}–{chapter.endPage || "?"}
                    </small> */}
                  </span>
                </label>
              );
            })}
          </div>

          <p className="field-hint">
            {selectedChapterNumbers.length} chapters selected
          </p>
        </div>
      )}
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
          {sourceMode === "all" && hasChapters && (
            <>
              <strong>Entire book selected</strong>
              <small>{analysis.chapters.length} chapters available</small>
            </>
          )}

          {sourceMode === "single" && selectedChapter && (
            <>
              <strong>
                Chapter {selectedChapter.number}: {selectedChapter.title}
              </strong>
              <small>
                PDF pages {selectedChapter.startPage}–
                {selectedChapter.endPage || "?"}
              </small>
            </>
          )}

          {sourceMode === "multiple" && selectedChapters?.length > 0 && (
            <>
              <strong>{selectedChapters.length} chapters selected</strong>
              <small>
                {selectedChapters.reduce(
                  (total, chapter) =>
                    total +
                    Math.max(
                      0,
                      Number(chapter.endPage || chapter.startPage) -
                        Number(chapter.startPage) +
                        1,
                    ),
                  0,
                )}{" "}
                pages selected
              </small>
            </>
          )}

          {!hasChapters &&
            "Upload and analyze a PDF to choose your question source."}

          {sourceMode === "multiple" &&
            selectedChapters.length === 0 &&
            hasChapters && (
              <small>Select at least one chapter to continue.</small>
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
            {sourceMode === "all"
              ? "Preview entire book"
              : sourceMode === "multiple"
                ? "Preview selected chapters"
                : "Preview chapter content"}{" "}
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
