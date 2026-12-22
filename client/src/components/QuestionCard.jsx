function QuestionCard({
  question,
  index,
  mode = "practice",
  answers = {},
  submitted = false,
  onAnswer,
}) {
  const isPreview = mode === "preview";
  const selectedAnswer = answers[index];

  const options = question.options || [];

  return (
    <article className="question">
      <div className="question-number">
        QUESTION {String(index + 1).padStart(2, "0")}
      </div>

      <h3>{question.question}</h3>

      <div
        className="options"
        role="group"
        aria-label={`Answer options for question ${index + 1}`}
      >
        {options.map((option, optionIndex) => {
          const letter = String.fromCharCode(65 + optionIndex);

          const optionText = String(option).replace(/^[A-Z][.)]\s*/i, "");

          const isSelected = selectedAnswer === letter;
          const isCorrect =
            submitted &&
            String(question.correctAnswer).toUpperCase() === letter;
          const isWrong = submitted && isSelected && !isCorrect;

          const optionClass = [
            "option",
            isSelected ? "selected" : "",
            isCorrect ? "correct" : "",
            isWrong ? "wrong" : "",
          ]
            .filter(Boolean)
            .join(" ");

          if (isPreview) {
            return (
              <div className="option" key={letter}>
                <span>{letter}</span>
                {optionText}
              </div>
            );
          }

          return (
            <button
              type="button"
              key={letter}
              className={optionClass}
              onClick={() => {
                if (!submitted) {
                  onAnswer?.(index, letter);
                }
              }}
              disabled={submitted}
              aria-pressed={isSelected}
            >
              <span>{letter}</span>
              {optionText}
            </button>
          );
        })}
      </div>

      {!isPreview && submitted && (
        <div className="explanation">
          <strong>Correct answer: {question.correctAnswer}</strong>

          {question.explanation && <p>{question.explanation}</p>}
        </div>
      )}
    </article>
  );
}

export default QuestionCard;
