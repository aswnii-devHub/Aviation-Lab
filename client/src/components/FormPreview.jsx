import QuestionCard from "./QuestionCard";

function FormPreview({ questions }) {
  return (
    <section className="panel">
      <div className="section-heading">
        <div className="step">Q</div>
        <div>
          <h2>Form preview</h2>
          <p>These are the exact questions that will be included.</p>
        </div>
      </div>

      {questions.map((q, i) => (
        <QuestionCard key={q.id || i} question={q} index={i} mode="preview" />
      ))}
    </section>
  );
}

export default FormPreview;
