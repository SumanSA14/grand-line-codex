import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useCharacters } from "../api";
import { berry } from "../lib/format";
import { PageHeader, Spinner } from "../components/ui";
import { CharacterImage } from "../components/CharacterImage";

type W = Record<string, number>;
type Q = { q: string; options: { label: string; w: W }[] };

const QUESTIONS: Q[] = [
  { q: "Your crew is cornered by a stronger enemy. You…", options: [
    { label: "Charge straight in — fists first, fear later", w: { luffy: 3, zoro: 1, ace: 1, kid: 1 } },
    { label: "Read the battlefield and out-think them", w: { law: 3, robin: 2, crocodile: 1, nami: 1 } },
    { label: "Put yourself between them and your friends", w: { sanji: 2, jinbe: 3, chopper: 1, sabo: 1 } },
    { label: "End it with one cold, perfect strike", w: { mihawk: 3, zoro: 2 } },
  ] },
  { q: "What's the dream that pulls you forward?", options: [
    { label: "Total freedom — to go wherever I want", w: { luffy: 3, shanks: 1, ace: 1 } },
    { label: "To be the undisputed best at my craft", w: { zoro: 3, sanji: 1, mihawk: 1 } },
    { label: "To uncover a truth the world is hiding", w: { robin: 3, law: 1, sabo: 1 } },
    { label: "Power, a name, and a throne to match", w: { doflamingo: 3, crocodile: 2, kid: 1 } },
  ] },
  { q: "Pick a power.", options: [
    { label: "A body of rubber (and a sleeping god)", w: { luffy: 3 } },
    { label: "Three blades and an unbreakable vow", w: { zoro: 3 } },
    { label: "Storms and the sky at my fingertips", w: { nami: 3, enel: 1 } },
    { label: "A 'Room' where I control everything", w: { law: 3, doflamingo: 1 } },
    { label: "Just my own two hands — no fruit needed", w: { sanji: 2, shanks: 2, garp: 2, mihawk: 1 } },
  ] },
  { q: "How would your friends describe you?", options: [
    { label: "Reckless, loud, impossible not to follow", w: { luffy: 3, ace: 1, kid: 1 } },
    { label: "Clever, a little greedy, always has a plan", w: { nami: 3, robin: 1, buggy: 1 } },
    { label: "Cool, quiet, hard to read", w: { robin: 2, law: 2, mihawk: 1, crocodile: 1 } },
    { label: "A goofball with a heart of gold", w: { usopp: 2, chopper: 2, brook: 2, franky: 1 } },
  ] },
  { q: "Your biggest flaw?", options: [
    { label: "Too trusting, too reckless", w: { luffy: 2, ace: 2 } },
    { label: "Absolutely no sense of direction", w: { zoro: 3 } },
    { label: "Pride that refuses to bend", w: { hancock: 2, doflamingo: 2, mihawk: 1 } },
    { label: "I go to pieces in front of a pretty face", w: { sanji: 3 } },
    { label: "I talk a much bigger game than I can back up", w: { usopp: 3, buggy: 2 } },
  ] },
  { q: "Last meal before the final battle?", options: [
    { label: "MEAT. All of it.", w: { luffy: 3 } },
    { label: "A flawless dish I cooked myself", w: { sanji: 3 } },
    { label: "Cotton candy and good company", w: { chopper: 3 } },
    { label: "A quiet cup of tea with a book", w: { robin: 2, nami: 1 } },
    { label: "Sake — and plenty of it", w: { zoro: 2, shanks: 2, jinbe: 1 } },
  ] },
  { q: "On a crew, your natural role is…", options: [
    { label: "The captain — point me at the horizon", w: { luffy: 3, kid: 1, shanks: 1 } },
    { label: "The blade they send in first", w: { zoro: 3, mihawk: 1, sabo: 1 } },
    { label: "The brain — maps, money, and plans", w: { nami: 2, robin: 2, law: 1 } },
    { label: "The builder/healer who keeps it all running", w: { franky: 2, chopper: 2, usopp: 1 } },
    { label: "The steady anchor who calms the storm", w: { jinbe: 3, brook: 1 } },
  ] },
  { q: "Someone insults a friend in front of you. You…", options: [
    { label: "Deck them on the spot", w: { luffy: 2, sanji: 1, kid: 2 } },
    { label: "Stay calm — then make them deeply regret it", w: { law: 2, crocodile: 2, robin: 1 } },
    { label: "Laugh it off, then quietly have your friend's back", w: { shanks: 2, brook: 1, usopp: 1 } },
    { label: "Lecture them on honor and loyalty first", w: { jinbe: 2, sabo: 2, zoro: 1 } },
  ] },
  { q: "You find a map to incredible treasure. First move?", options: [
    { label: "Set sail this instant, plan later", w: { luffy: 3, ace: 1 } },
    { label: "Calculate the risk, the route, and the cut", w: { nami: 2, law: 2, crocodile: 1 } },
    { label: "Research the history behind it first", w: { robin: 3 } },
    { label: "Gather a strong crew before anything", w: { kid: 2, doflamingo: 1, shanks: 1 } },
  ] },
  { q: "Your ideal day off?", options: [
    { label: "A wild adventure — boredom is the enemy", w: { luffy: 2, ace: 1, franky: 1 } },
    { label: "Training until I drop, then a nap", w: { zoro: 3 } },
    { label: "Tangerines, sunshine, and a fat wallet", w: { nami: 3 } },
    { label: "Cooking, flirting, and a fine cigarette", w: { sanji: 3 } },
    { label: "Music, jokes, and a good drink with friends", w: { brook: 2, usopp: 1, shanks: 1 } },
  ] },
];

const WHY: Record<string, string> = {
  luffy: "Free, fearless, impossible to keep down — you lead with your heart and drag everyone toward the horizon.",
  zoro: "Disciplined and unbreakable, you'll cut down anything between you and your goal (just don't ask you for directions).",
  nami: "Sharp, resourceful and a little cheeky — you out-think the storm and never lose sight of the prize.",
  sanji: "Chivalrous and fiery, you fight to protect — and to feed — the people you love.",
  robin: "Calm, clever and endlessly curious, you chase the truths others are too afraid to touch.",
  chopper: "Big heart, bigger courage — you heal the crew, believe in everyone, and never, ever give up.",
  usopp: "A dreamer and a showman; your courage is quiet but, when it counts, you become a true warrior of the sea.",
  franky: "Loud, loyal and brilliant — you build the dream and ride it straight off the edge of the world. SUPER!",
  brook: "Soulful and silly in equal measure, you turn even the darkest sea into a song.",
  jinbe: "Steadfast and honourable — the helmsman everyone trusts when the storm hits hardest.",
  law: "A cold strategist with a hidden cause; you play the long game and walk away the winner.",
  ace: "Warm, loyal and blazing bright — you would burn the whole world down for your family.",
  sabo: "Principled and fierce, you fight for the freedom of people who can't fight for themselves.",
  shanks: "Easygoing yet world-shaking — your presence alone can change the course of history.",
  mihawk: "Solitary and supremely skilled, you are the summit that everyone else is still climbing.",
  hancock: "Proud, dazzling and fierce; you rule entirely on your own terms.",
  doflamingo: "Charismatic and ruthless, you pull every string in the room before anyone notices the threads.",
  crocodile: "Patient and cunning — give you a desert and you'll build an empire.",
  kid: "Brash, stubborn and ambitious; you'd rather break than bow.",
  garp: "A force of nature with a soft spot you'd never admit to — loyal to your own idea of justice.",
  buggy: "Somehow you fail upward into legend — equal parts coward, schemer, and (accidental) emperor.",
  enel: "Aloof and grandiose, you aim higher than anyone dares — all the way to the moon.",
};

export default function Persona() {
  const all = useCharacters({ sort: "name_asc" });
  const [answers, setAnswers] = useState<(number | null)[]>(Array(QUESTIONS.length).fill(null));
  const [done, setDone] = useState(false);

  const result = useMemo(() => {
    const tally: W = {};
    answers.forEach((a, qi) => {
      if (a === null) return;
      const w = QUESTIONS[qi].options[a].w;
      for (const k in w) tally[k] = (tally[k] || 0) + w[k];
    });
    let best = "luffy", bestV = -1;
    for (const k in tally) if (tally[k] > bestV) { best = k; bestV = tally[k]; }
    return best;
  }, [answers]);

  const answeredCount = answers.filter((a) => a !== null).length;
  const allAnswered = answeredCount === QUESTIONS.length;
  const char = all.data?.results.find((c) => c.slug === result);

  function pick(qi: number, oi: number) { setAnswers((prev) => prev.map((v, i) => (i === qi ? oi : v))); }
  function reset() { setAnswers(Array(QUESTIONS.length).fill(null)); setDone(false); window.scrollTo({ top: 0, behavior: "smooth" }); }

  return (
    <div className="max-w-3xl">
      <PageHeader kicker="Interactive" title="Which One Piece character are you?"
        sub="Ten questions. One verdict. Find out who on the Grand Line you really are." />

      {!done ? (
        <div className="space-y-5">
          {/* progress */}
          <div className="sticky top-[68px] z-10 -mx-1 rounded-full bg-parchment-50/90 px-3 py-2 backdrop-blur dark:bg-florian-900/90">
            <div className="flex items-center justify-between">
              <span className="font-stamp text-xs uppercase tracking-widest text-ink-faint">{answeredCount} / {QUESTIONS.length} answered</span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
              <div className="h-full rounded-full bg-pirate transition-[width]" style={{ width: `${(answeredCount / QUESTIONS.length) * 100}%` }} />
            </div>
          </div>

          {QUESTIONS.map((q, qi) => (
            <div key={qi} className="panel p-5">
              <p className="font-display text-lg font-bold">{qi + 1}. {q.q}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.options.map((o, oi) => {
                  const sel = answers[qi] === oi;
                  return (
                    <button key={oi} onClick={() => pick(qi, oi)}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${sel ? "border-pirate bg-pirate/10 font-semibold" : "border-ink/15 hover:bg-ink/5 dark:border-white/10 dark:hover:bg-white/5"}`}>
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <button className="btn btn-primary w-full text-base" disabled={!allAnswered} onClick={() => { setDone(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
            {allAnswered ? "Reveal my pirate ▸" : `Answer all ${QUESTIONS.length} questions (${QUESTIONS.length - answeredCount} left)`}
          </button>
        </div>
      ) : (
        <div className="panel overflow-hidden">
          {all.isLoading || !char ? <Spinner /> : (
            <div className="grid sm:grid-cols-2">
              <div className="relative aspect-[3/4] bg-florian-800">
                <CharacterImage src={char.image_url} name={char.name} monoSize="text-6xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
              </div>
              <div className="flex flex-col gap-2 p-6">
                <p className="eyebrow">You are most like…</p>
                <h2 className="font-poster text-4xl leading-none">{char.name}</h2>
                {char.epithet && <p className="text-lg italic text-treasure">"{char.epithet}"</p>}
                <p className="mt-1 text-ink-soft dark:text-parchment-200">{WHY[result] || "A true child of the sea."}</p>
                {char.current_bounty ? <p className="nums mt-2 font-poster text-2xl text-pirate">{berry(char.current_bounty)}</p> : null}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <Link to={`/characters/${char.slug}`} className="btn btn-primary">Open their profile ▸</Link>
                  <button className="btn" onClick={reset}>↻ Retake</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
