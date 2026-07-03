import { useState } from "react";
import { useQuiz } from "../api";
import { PageHeader, Spinner, ErrorBox } from "../components/ui";

function todaySeed() {
  const d = new Date();
  return d.getFullYear() * 1000 + d.getMonth() * 31 + d.getDate();
}

export default function Quiz() {
  const [seed, setSeed] = useState(todaySeed());
  const { data, isLoading, error, refetch } = useQuiz(seed, 5);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const questions = data?.questions ?? [];
  const score = questions.reduce((acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0), 0);

  function newQuiz() {
    setSeed((s) => s + 7);
    setAnswers({});
    setSubmitted(false);
    setTimeout(() => refetch(), 0);
  }

  return (
    <div className="max-w-2xl">
      <PageHeader kicker="Marine Entrance Exam" title="Daily Quiz"
        sub="Five questions drawn fresh from the codex. Prove your knowledge of the seas." />

      {isLoading ? <Spinner label="Drawing questions…" /> : error ? <ErrorBox error={error} /> : (
        <div className="space-y-4">
          {questions.map((q, i) => (
            <div key={i} className="panel p-4">
              <p className="font-display text-lg font-bold">{i + 1}. {q.q}</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt) => {
                  const chosen = answers[i] === opt;
                  const correct = submitted && opt === q.answer;
                  const wrong = submitted && chosen && opt !== q.answer;
                  return (
                    <button key={opt} disabled={submitted}
                      onClick={() => setAnswers((a) => ({ ...a, [i]: opt }))}
                      className={`rounded-md border px-3 py-2 text-left text-sm transition
                        ${correct ? "border-marine bg-marine/10 text-marine-deep" :
                          wrong ? "border-pirate bg-pirate/10 text-pirate" :
                          chosen ? "border-treasure bg-treasure/10" : "border-ink/20 hover:bg-parchment-200/60 dark:hover:bg-florian-700"}`}>
                      {opt}{correct && " ✓"}{wrong && " ✗"}
                    </button>
                  );
                })}
              </div>
              {submitted && <p className="mt-2 text-sm italic text-ink-soft dark:text-parchment-200">{q.explain}</p>}
            </div>
          ))}

          {!submitted ? (
            <button className="btn btn-primary w-full text-base"
              disabled={Object.keys(answers).length < questions.length}
              onClick={() => setSubmitted(true)}>
              Submit answers
            </button>
          ) : (
            <div className="panel p-5 text-center">
              <p className="font-display text-3xl font-black text-treasure">{score} / {questions.length}</p>
              <p className="mt-1 text-ink-soft dark:text-parchment-200">
                {score === questions.length ? "Pirate King-level knowledge! 👑" :
                 score >= 3 ? "A worthy member of the Worst Generation." : "Back to East Blue with you, rookie."}
              </p>
              <button className="btn mt-3" onClick={newQuiz}>🎲 New quiz</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
