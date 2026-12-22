import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

import { API, apiRequest } from "./services/api";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsAndService from "./pages/TermsAndService";
import { exportAviationPdfs } from "./utils/exportPdf";
import { exportAviationWord } from "./utils/exportWord";
import PublicForm from "./pages/PublicForm";
import Header from "./components/Header";
import Navigation from "./components/Navigation";
import UploadSection from "./components/UploadSection";
import TestSettings from "./components/TestSettings";
import FormBuilder from "./components/FormBuilder";
import FormPreview from "./components/FormPreview";
import PracticeSession from "./components/PracticeSection";
import ChapterPreview from "./components/ChapterPreview";

export default function App() {
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [chapterNumber, setChapterNumber] = useState("");
  const [preview, setPreview] = useState(null);
  const [generatedSource, setGeneratedSource] = useState(null);
  const [count, setCount] = useState("10");
  const [difficulty, setDifficulty] = useState("mixed");
  const [questionType, setQuestionType] = useState("mixed");
  const [activeTab, setActiveTab] = useState("practice");
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [collectName, setCollectName] = useState(false);
  const [collectEmail, setCollectEmail] = useState(false);
  const [shuffleQuestions, setShuffleQuestions] = useState(false);
  const [showScore, setShowScore] = useState(true);
  const [pointsPerQuestion, setPointsPerQuestion] = useState("2");
  const [requireAllQuestions, setRequireAllQuestions] = useState(true);
  const [createdForm, setCreatedForm] = useState(null);
  const [googleStatus, setGoogleStatus] = useState({
    connected: false,
    configured: true,
  });
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selectedChapter = useMemo(
    () => analysis?.chapters?.find((c) => String(c.number) === chapterNumber),
    [analysis, chapterNumber],
  );
  const score = questions.reduce(
    (sum, q, index) => sum + (answers[index] === q.correctAnswer ? 1 : 0),
    0,
  );

  const currentPath = window.location.pathname;

  const publicMatch = currentPath.match(/^\/form\/([^/]+)\/?$/);

  const isLegalPage =
    currentPath === "/privacy-policy" || currentPath === "/terms-of-service";

  useEffect(() => {
    if (publicMatch || isLegalPage) return;
    const params = new URLSearchParams(window.location.search);
    const googleResult = params.get("google");
    // Restore application state after returning from Google
    if (googleResult === "connected" || googleResult === "error") {
      const savedState = sessionStorage.getItem("aviationFormState");

      if (savedState) {
        try {
          const parsedState = JSON.parse(savedState);

          setQuestions(parsedState.questions || []);
          setFormTitle(parsedState.formTitle || "");
          setFormDescription(parsedState.formDescription || "");
          setGeneratedSource(parsedState.generatedSource || null);

          setCollectName(parsedState.collectName ?? false);
          setCollectEmail(parsedState.collectEmail ?? false);
          setShuffleQuestions(parsedState.shuffleQuestions ?? false);
          setShowScore(parsedState.showScore ?? true);
          setPointsPerQuestion(String(parsedState.pointsPerQuestion ?? "2"));
          setRequireAllQuestions(parsedState.requireAllQuestions ?? true);
        } catch (error) {
          console.error("Failed to restore form state:", error);
        }

        sessionStorage.removeItem("aviationFormState");
      }
    }

    if (googleResult === "connected") {
      console.log("Google OAuth callback detected");
      setActiveTab("form");
      setNotice("Google account connected. You can now create Google Forms.");
      apiRequest(`${API}/api/google/status`)
        .then((data) => {
          console.log("Google status:", data);
          setGoogleStatus(data);
        })
        .catch((error) => {
          console.error("Google status check failed:", error);
          setGoogleStatus({ connected: false });
        });

      window.history.replaceState({}, "", window.location.pathname);
      return;
    }

    if (googleResult === "error") {
      setError(
        `Google connection failed: ${
          params.get("reason") || "Please try again."
        }`,
      );
      window.history.replaceState({}, "", window.location.pathname);
      return;
    }
    apiRequest(`${API}/api/google/status`)
      .then(setGoogleStatus)
      .catch(() => setGoogleStatus({ connected: false }));
  }, []);

  if (publicMatch) return <PublicForm formId={publicMatch[1]} />;

  if (currentPath === "/privacy-policy") return <PrivacyPolicy />;
  if (currentPath === "/terms-of-service") return <TermsAndService />;

  function handleChapterChange(nextChapterNumber) {
    setChapterNumber(nextChapterNumber);
    setPreview(null);
    setGeneratedSource(null);
    setQuestions([]);
    setAnswers({});
    setSubmitted(false);
    setCreatedForm(null);
    setError("");
    setNotice("");
  }

  function onFileChange(nextFile) {
    const selectedFile = nextFile || null;
    setFile(selectedFile);
    setAnalysis(null);
    setPreview(null);
    setGeneratedSource(null);
    setQuestions([]);
    setAnswers({});
    setSubmitted(false);
    setError("");
    setNotice("");
    setChapterNumber("");
    setCreatedForm(null);
    if (selectedFile) analyzePdf(selectedFile);
  }

  async function analyzePdf(selectedFile = file) {
    if (!selectedFile) {
      setError("Choose a PDF file first.");
      return;
    }
    setBusy("analyze");
    setError("");
    setNotice("");
    setAnalysis(null);
    setPreview(null);
    setGeneratedSource(null);
    setQuestions([]);
    try {
      const body = new FormData();
      body.append("file", selectedFile);
      const data = await apiRequest(`${API}/api/documents/analyze`, {
        method: "POST",
        body,
      });
      console.log(data);
      setAnalysis(data);
      const first = data.chapters?.[0];
      if (first) setChapterNumber(String(first.number));
      setNotice(
        `PDF analyzed: ${data.pageCount} pages and ${data.chapters?.length || 0} detected chapters. No AI credits used.`,
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }

  async function loadChapterText() {
    if (!analysis || !selectedChapter)
      throw new Error("Analyze the PDF and select a detected chapter first.");
    // return apiRequest(`${API}/api/documents/chapter-preview`, {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify({
    //     documentId: analysis.documentId,
    //     chapter: Number(selectedChapter.number),
    //     title: selectedChapter.title,
    //   }),
    // });
    return apiRequest(`${API}/api/documents/chapter-preview`, {
      method: "POST",
      timeoutMs: 180000,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documentId: analysis.documentId,
        chapter: Number(selectedChapter.number),
        title: selectedChapter.title,
      }),
    });
  }

  async function previewChapter() {
    if (!analysis || !selectedChapter) {
      setError("Analyze the PDF and select a detected chapter first.");
      return;
    }
    setBusy("preview");
    setError("");
    setNotice("");
    setPreview(null);
    try {
      const data = await loadChapterText();
      setPreview(data);
      setNotice(
        "Chapter preview is ready. You can now review the extracted text.",
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }

  async function generate() {
    if (!analysis || !selectedChapter) {
      setError("Upload and analyze a PDF, then select a chapter.");
      return;
    }
    setBusy("generate");
    setError("");
    setNotice("");
    setQuestions([]);
    setAnswers({});
    setSubmitted(false);
    setCreatedForm(null);
    try {
      // Preview is optional: load the selected chapter text automatically if it was not previewed.
      const chapterData =
        preview && String(preview.chapter) === String(selectedChapter.number)
          ? preview
          : await loadChapterText();
      const data = await apiRequest(`${API}/api/questions/generate`, {
        method: "POST",
        timeoutMs: 180000,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceText: chapterData.sourceText,
          chapter: chapterData.chapter,
          title: chapterData.title,
          startPage: chapterData.startPage,
          endPage: chapterData.endPage,
          count: Number(count),
          difficulty,
          questionType,
        }),
      });
      setQuestions(data.questions || []);
      setGeneratedSource({
        chapter: chapterData.chapter,
        title: chapterData.title,
        startPage: chapterData.startPage,
        endPage: chapterData.endPage,
      });
      setFormTitle(`${chapterData.title} — Practice Form`);
      setNotice(`Generated ${data.questions?.length || 0} questions.`);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }

  async function connectGoogle() {
    setError("");
    setNotice("");

    try {
      const data = await apiRequest(`${API}/api/google/auth-url`);
      // Preserve generated data before leaving the application
      sessionStorage.setItem(
        "aviationFormState",
        JSON.stringify({
          questions,
          formTitle,
          formDescription,
          generatedSource,
          collectName,
          collectEmail,
          shuffleQuestions,
          showScore,
          pointsPerQuestion,
          requireAllQuestions,
        }),
      );

      window.location.href = data.url;
    } catch (e) {
      setError(e.message);
    }
  }

  async function createForm() {
    if (!questions.length) {
      setError("Generate questions before creating a Google Form.");
      return;
    }
    if (!googleStatus.connected) {
      setError("Connect your Google account before creating a Google Form.");
      return;
    }
    setBusy("form");
    setError("");
    setNotice("");
    setCreatedForm(null);
    try {
      const data = await apiRequest(`${API}/api/google/forms/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formTitle,
          description: formDescription,
          questions,
          settings: {
            collectName,
            collectEmail,
            shuffleQuestions,
            showScore,
            pointsPerQuestion: Number(pointsPerQuestion),
            requireAllQuestions,
          },
          source: {
            chapterTitle: generatedSource?.title || preview?.title,
            startPage: generatedSource?.startPage || preview?.startPage,
            endPage: generatedSource?.endPage || preview?.endPage,
          },
        }),
      });
      setCreatedForm(data);
      setNotice("Google Form created in your Google account.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }

  async function copyShareLink() {
    const shareUrl = createdForm?.responderUrl;
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setNotice("Google Forms responder link copied.");
    } catch {
      setNotice(`Copy this link: ${shareUrl}`);
    }
  }

  async function exportToWord() {
    try {
      await exportAviationWord({
        chapter: generatedSource?.title || preview?.title || "Aviation",
        questions,
      });

      setNotice("Word documents generated successfully.");
      setError("");
    } catch (error) {
      setError(error.message);
    }
  }

  function exportToPdf() {
    try {
      exportAviationPdfs({
        chapter: generatedSource?.title || preview?.title || "Aviation",
        questions,
      });

      setNotice("PDF documents generated successfully.");
      setError("");
    } catch (error) {
      setError(error.message);
    }
  }

  function exportQuestions() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            chapter: generatedSource?.title || preview?.title,
            pageRange: [
              generatedSource?.startPage || preview?.startPage,
              generatedSource?.endPage || preview?.endPage,
            ],
            questions,
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "aviation-practice-questions.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="app-shell">
      <Header />
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        questionCount={questions.length}
      />
      <main className="main">
        {activeTab === "practice" ? (
          <>
            <section className="hero">
              <div className="eyebrow">
                <span /> AI-POWERED STUDY TOOL
              </div>
              <h1>
                Turn your study material
                <br />
                <span>into exam practice.</span>
              </h1>
              <p>
                Upload an aviation textbook, select a detected chapter, inspect
                its extracted text, and create a multiple-choice practice test.
              </p>
              <div className="hero-meta">
                <span>
                  <CheckCircle2 size={15} /> Page-aware extraction
                </span>
                <span>
                  <CheckCircle2 size={15} /> Optional chapter preview
                </span>
                <span>
                  <CheckCircle2 size={15} /> Score and explanations
                </span>
              </div>
            </section>

            <div className="workspace">
              <UploadSection
                file={file}
                analysis={analysis}
                busy={busy}
                onFileChange={onFileChange}
              />
              <TestSettings
                analysis={analysis}
                chapterNumber={chapterNumber}
                onChapterChange={handleChapterChange}
                count={count}
                setCount={setCount}
                difficulty={difficulty}
                setDifficulty={setDifficulty}
                questionType={questionType}
                setQuestionType={setQuestionType}
                selectedChapter={selectedChapter}
                busy={busy}
                file={file}
                onPreview={previewChapter}
                onGenerate={generate}
              />
            </div>

            {error && (
              <div className="alert alert-error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}
            {notice && (
              <div className="alert alert-success">
                <CheckCircle2 size={18} />
                <span>{notice}</span>
              </div>
            )}

            <ChapterPreview preview={preview} />
            {questions.length > 0 && (
              <PracticeSession
                questions={questions}
                answers={answers}
                submitted={submitted}
                score={score}
                difficulty={difficulty}
                generatedSource={generatedSource}
                preview={preview}
                selectedChapter={selectedChapter}
                onAnswer={(index, letter) =>
                  setAnswers((prev) => ({
                    ...prev,
                    [index]: letter,
                  }))
                }
                onSubmit={() => setSubmitted(true)}
                onRetry={() => {
                  setAnswers({});
                  setSubmitted(false);
                }}
                exportQuestions={exportQuestions}
                exportToPdf={exportToPdf}
                exportToWord={exportToWord}
              />
            )}
          </>
        ) : (
          <section className="form-builder">
            <FormBuilder
              questions={questions}
              formTitle={formTitle}
              setFormTitle={setFormTitle}
              formDescription={formDescription}
              setFormDescription={setFormDescription}
              collectName={collectName}
              setCollectName={setCollectName}
              collectEmail={collectEmail}
              setCollectEmail={setCollectEmail}
              shuffleQuestions={shuffleQuestions}
              setShuffleQuestions={setShuffleQuestions}
              showScore={showScore}
              setShowScore={setShowScore}
              pointsPerQuestion={pointsPerQuestion}
              setPointsPerQuestion={setPointsPerQuestion}
              requireAllQuestions={requireAllQuestions}
              setRequireAllQuestions={setRequireAllQuestions}
              googleStatus={googleStatus}
              busy={busy}
              connectGoogle={connectGoogle}
              createForm={createForm}
              createdForm={createdForm}
              copyShareLink={copyShareLink}
            />

            <FormPreview questions={questions} />
          </section>
        )}
        <footer>
          <span>AVIATIONLAB</span>
          <span>Study smart. Fly prepared.</span>

          <div className="footer-links">
            <a href="/privacy-policy">Privacy Policy</a>
            <a href="/terms-of-service">Terms of Service</a>
          </div>
        </footer>
      </main>
    </div>
  );
}
