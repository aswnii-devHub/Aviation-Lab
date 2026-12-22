import { UploadCloud, LoaderCircle, CheckCircle2 } from "lucide-react";

function UploadSection({ file, analysis, busy, onFileChange }) {
  const isBusy = Boolean(busy);

  return (
    <section className="panel">
      <div className="section-heading">
        <div className="step">01</div>
        <div>
          <h2>Source material</h2>
          <p>Upload a selectable-text PDF.</p>
        </div>
      </div>

      <label
        className={`dropzone ${file ? "has-file" : ""}`}
        htmlFor="pdf-file"
        aria-disabled={isBusy}
      >
        <input
          id="pdf-file"
          type="file"
          accept=".pdf,application/pdf"
          disabled={isBusy}
          onChange={(e) => {
            const selectedFile = e.target.files?.[0];
            if (selectedFile) onFileChange(selectedFile);
            e.target.value = "";
          }}
        />

        <span className="upload-icon">
          <UploadCloud size={23} />
        </span>

        {file ? (
          <>
            <strong>{file.name}</strong>
            <span>{(file.size / 1048576).toFixed(2)} MB · PDF selected</span>
          </>
        ) : (
          <>
            <strong>Choose a PDF file</strong>
            <span>Click to browse · Maximum 100 MB</span>
          </>
        )}
      </label>

      {busy === "analyze" && (
        <div className="upload-loading">
          <LoaderCircle className="spin" size={22} />
          <div>
            <strong>Analyzing your PDF</strong>
            <span>Extracting content and detecting chapters...</span>
          </div>
        </div>
      )}

      {analysis && busy !== "analyze" && (
        <div className="verified">
          <CheckCircle2 size={15} />
          PDF analyzed successfully
        </div>
      )}

      {analysis && (
        <div className="file-stats">
          <div>
            <span>Pages</span>
            <strong>{analysis.pageCount}</strong>
          </div>

          <div>
            <span>Characters</span>
            <strong>
              {Number(analysis.extractedCharacters).toLocaleString()}
            </strong>
          </div>

          <div>
            <span>Detected chapters</span>
            <strong>
              {analysis.chapters?.length > 0
                ? analysis.chapters[analysis.chapters.length - 1].number
                : 0}
            </strong>
          </div>
        </div>
      )}

      <p className="helper">
        PDF analysis runs automatically after upload. Preview is optional;
        generating questions will prepare the selected chapter text
        automatically.
      </p>

      {analysis?.warning && (
        <p className="helper warning">{analysis.warning}</p>
      )}
    </section>
  );
}

export default UploadSection;
