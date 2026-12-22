import {
  Download,
  RotateCcw,
  CheckCircle2,
  CircleCheck,
  ClipboardList,
} from "lucide-react";

import QuestionCard from "./QuestionCard";

function PracticeSession({
  questions,
  answers,
  submitted,
  score,
  difficulty,
  generatedSource,
  preview,
  selectedChapter,
  onAnswer,
  onSubmit,
  onRetry,
  exportQuestions,
  exportToPdf,
  exportToWord,
}) {
  const answeredCount = questions.filter((_, index) =>
    Boolean(answers[index]),
  ).length;

  const progress = questions.length
    ? (answeredCount / questions.length) * 100
    : 0;

  const percentage = questions.length
    ? Math.round((score / questions.length) * 100)
    : 0;

  return (
    <section className="panel result-panel">
      <div className="result-head">
        <div>
          <div className="eyebrow">PRACTICE SESSION</div>
          <h2>
            {generatedSource?.title || preview?.title || selectedChapter?.title}
          </h2>
          <p>
            {questions.length} multiple-choice questions · {difficulty}{" "}
            difficulty
          </p>
        </div>

        <div className="export-dropdown">
          <Download size={18} />

          <select
            defaultValue=""
            aria-label="Export practice questions"
            onChange={(e) => {
              const format = e.target.value;

              if (format === "json") exportQuestions();
              if (format === "pdf") exportToPdf();
              if (format === "word") exportToWord();

              e.target.value = "";
            }}
          >
            <option value="" disabled>
              Export
            </option>
            <option value="json">Export JSON</option>
            <option value="pdf">Export PDF</option>
            <option value="word">Export Word</option>
          </select>
        </div>
      </div>

      {questions.map((q, i) => (
        <QuestionCard
          key={q.id || i}
          question={q}
          index={i}
          answers={answers}
          submitted={submitted}
          onAnswer={onAnswer}
        />
      ))}

      <div className="quiz-footer">
        {submitted ? (
          <>
            <div className="submission-confirmation">
              <CircleCheck size={17} />
              <span>Answers submitted successfully</span>
            </div>

            <button
              type="button"
              className="button button-primary"
              onClick={onRetry}
            >
              <RotateCcw size={15} />
              Try again
            </button>
          </>
        ) : (
          <button
            type="button"
            className="button button-primary"
            onClick={onSubmit}
            disabled={answeredCount !== questions.length}
          >
            <CheckCircle2 size={17} />
            Submit answers ({answeredCount}/{questions.length})
          </button>
        )}
      </div>
    </section>
  );
}

export default PracticeSession;
