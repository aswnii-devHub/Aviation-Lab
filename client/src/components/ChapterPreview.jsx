import { CheckCircle2, FileText, BookOpen } from "lucide-react";

function ChapterPreview({ preview }) {
  if (!preview) return null;

  return (
    <section className="panel result-panel">
      <div className="result-head">
        <div>
          <div className="eyebrow">EXTRACTION REVIEW</div>
          <h2>
            Chapter {preview.chapter}: {preview.title}
          </h2>
          {/* <p>
            PDF pages {preview.startPage}–{preview.endPage} ·{" "}
            {Number(preview.extractedCharacters).toLocaleString()} characters
          </p> */}
        </div>

        <span className="verified">
          <CheckCircle2 size={15} />
          Preview ready
        </span>
      </div>

      <div className="preview-toolbar">
        <div>
          <FileText size={16} />
          <span>Extracted chapter content</span>
        </div>
        <span>READ ONLY</span>
      </div>

      <div className="text-preview">{preview.preview}</div>

      <div className="preview-guidance">
        <BookOpen size={18} />
        <div>
          <strong>Review before generating</strong>
          <p>
            Check that the content starts with the selected chapter and ends
            before the next chapter. If the extracted boundaries look incorrect,
            do not generate questions.
          </p>
        </div>
      </div>
    </section>
  );
}

export default ChapterPreview;
