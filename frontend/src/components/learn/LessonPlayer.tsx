import { useEffect, useMemo, useRef, useState } from "react"; // useState = memory, useMemo = remember value, useRef = mutable box, useEffect = cleanup
import { Link } from "react-router-dom"; // Link for going back to the Learn page
import { motion, AnimatePresence } from "framer-motion"; // motion = animated tags, AnimatePresence = animate things leaving the screen
import type { FlashLesson, Card } from "../../data/learnTypes"; // import our lesson type and card type

function Confetti() { // confetti burst for the recap card
  const pieces = useMemo(() => Array.from({ length: 28 }, (_, i) => ({ // make 28 pieces once (like a list of 28 items)
    id: i, // unique id for each piece
    left: Math.random() * 100, // random horizontal start, in percent
    delay: Math.random() * 0.4, // random delay so they don't all fall together
    size: 6 + Math.random() * 8, // random size in pixels
    color: ["#facc15", "#34d399", "#60a5fa", "#ffffff", "#f472b6"][i % 5], // pick a colour in turn
    spin: Math.random() * 720 - 360, // random spin amount in degrees
  })), []); // empty list = calculate only once
  return ( // what shows on screen
    <div className="pointer-events-none absolute inset-0 overflow-hidden"> {/* layer over the card, ignores clicks */}
      {pieces.map((p) => ( // loop over every piece
        <motion.span // one animated piece
          key={p.id} // key helps React tell pieces apart
          className="absolute top-0 block rounded-sm" // start at the top edge
          style={{ left: `${p.left}%`, width: p.size, height: p.size, background: p.color }} // position, size and colour
          initial={{ y: -20, opacity: 1, rotate: 0 }} // start above the card
          animate={{ y: 380, opacity: 0, rotate: p.spin }} // fall down, fade out, spin
          transition={{ duration: 1.8, delay: p.delay, ease: "easeIn" }} // how long and how it speeds up
        />
      ))}
    </div>
  );
} // end of Confetti

function FlipCard({ question, answer }: { question: string; answer: string }) { // 3D flip card
  const [flipped, setFlipped] = useState(false); // remembers if the card is flipped
  return ( // what shows on screen
    <div> {/* outer box */}
      <div style={{ perspective: 1000 }}> {/* perspective gives the 3D depth */}
        <motion.div // the part that rotates
          className="relative min-h-[130px]" // keeps space for the text
          style={{ transformStyle: "preserve-3d" }} // keep both faces in 3D space
          animate={{ rotateY: flipped ? 180 : 0 }} // rotate half a turn when flipped
          transition={{ duration: 0.6 }} // takes 0.6 seconds
        >
          <div className="absolute inset-0" style={{ backfaceVisibility: "hidden" }}>{question}</div> {/* front face: question, hidden when turned away */}
          <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>{answer}</div> {/* back face: answer, pre-turned around */}
        </motion.div>
      </div>
      <button onClick={() => setFlipped(!flipped)}>{flipped ? "Show question" : "Flip to see answer"}</button> {/* toggles the flip */}
    </div>
  );
} // end of FlipCard

function QuizCard({ question, options, answerIndex }: { question: string; options: string[]; answerIndex: number }) { // quiz card
  const [picked, setPicked] = useState<number | null>(null); // which option was tapped, null = none yet
  return ( // what shows on screen
    <div> {/* outer box */}
      <p>{question}</p> {/* the quiz question */}
      {options.map((option, i) => { // loop over every option
        const isRight = i === answerIndex; // true if this option is the right answer
        const isPicked = picked === i; // true if the user tapped this option
        const btnClass = // choose button colour after the user taps
          picked === null // has the user tapped yet?
            ? "" // not yet: keep the default white look
            : isRight // this is the right option
              ? "!bg-green-500 !text-white !opacity-100" // turn green with white text
              : isPicked // user tapped this wrong option
                ? "!bg-red-500 !text-white !opacity-100" // turn red with white text
                : "!opacity-60"; // all other options fade out
        return ( // render the animated option row
          <motion.div // animated wrapper around each option
            key={i} // key helps React tell rows apart
            animate={ // choose the animation for this row
              picked === i // is this the option the user tapped?
                ? i === answerIndex // yes: was it the right one?
                  ? { scale: [1, 1.08, 1] } // right answer: small pop
                  : { x: [0, -10, 10, -10, 10, 0] } // wrong answer: shake left and right
                : {} // not tapped: no animation
            }
            transition={{ duration: 0.4 }} // animation length
          >
            <button className={btnClass} onClick={() => setPicked(i)} disabled={picked !== null}>{option}</button> {/* tap to answer, locked after first tap */}
          </motion.div>
        );
      })}
      {picked !== null && ( // show the result only after a tap
        <motion.p // result text fades in
          className="mt-3 font-bold" // bold with space above
          initial={{ opacity: 0, y: 8 }} // start slightly lower and invisible
          animate={{ opacity: 1, y: 0 }} // move up and appear
        >
          {picked === answerIndex ? "✅ Correct!" : "❌ Not quite. Right answer: " + options[answerIndex]} {/* compare tapped index with the right one */}
        </motion.p>
      )}
    </div>
  );
} // end of QuizCard

function SayThisCard({ mode = "say", dont, say }: { mode?: "say" | "do"; dont: string; say: string }) { // shows Don't say/do above Say/Do this
  const isDo = mode === "do"; // check if this card is about physical actions
  return ( // stack the red and green boxes
    <div className="space-y-3"> {/* vertical gap between the two boxes */}
      <div className="rounded-2xl bg-red-600/90 p-4 text-white shadow"> {/* big red box on top */}
        <p className="text-xs font-bold uppercase tracking-wide opacity-90">{isDo ? "❌ Don't do" : "❌ Don't say"}</p> {/* red box label */}
        <p className="mt-1 text-base font-medium">{dont}</p> {/* what to avoid */}
      </div>
      <div className="rounded-2xl bg-green-600/90 p-4 text-white shadow"> {/* big green box below */}
        <p className="text-xs font-bold uppercase tracking-wide opacity-90">{isDo ? "✅ Do this" : "✅ Say this"}</p> {/* green box label */}
        <p className="mt-1 text-base font-medium">{say}</p> {/* what to do or say */}
      </div>
    </div>
  );
} // end of SayThisCard

type VoiceExample = Extract<Card, { kind: "voicedemo" }>["examples"][number]; // type for one voice demo example

function VoiceDemoCard({ title, examples }: { title: string; examples: VoiceExample[] }) { // interactive voice demo card
  const [active, setActive] = useState<"wrong" | "right" | null>(null); // which avatar is speaking right now
  const [done, setDone] = useState<Record<string, boolean>>({}); // remembers which examples finished speaking
  const timerRef = useRef<number | null>(null); // holds the pause timer between speech parts
  const runIdRef = useRef(0); // tracks the current speech run so old callbacks stop
  const supported = typeof window !== "undefined" && "speechSynthesis" in window; // check if browser can speak

  const stopSpeech = () => { // stops any active speech and timers
    runIdRef.current += 1; // invalidate any older speech callbacks
    if (timerRef.current !== null) { // check if a pause timer is waiting
      window.clearTimeout(timerRef.current); // cancel the waiting timer
      timerRef.current = null; // clear the timer reference
    }
    if (supported) { // only call speechSynthesis if the browser supports it
      window.speechSynthesis.cancel(); // stop any queued or playing speech
    }
    setActive(null); // clear the active avatar state
  }; // end of stopSpeech

  useEffect(() => () => stopSpeech(), []); // stop speech when leaving this card

  const handleTap = (ex: VoiceExample) => { // runs when the user taps an avatar
    if (active === ex.label) { // did the user tap the already-speaking avatar?
      stopSpeech(); // yes: stop the speech
      return; // exit early
    }
    stopSpeech(); // stop any other speech first
    const myRun = ++runIdRef.current; // create a new id for this speech run
    setActive(ex.label); // mark this avatar as active
    if (!supported) { // if speechSynthesis is missing in this browser
      setDone((prev) => ({ ...prev, [ex.label]: true })); // still mark as done so tip and bubble show
      return; // skip speaking
    }
    const parts = ex.text.split(" | "); // split text on " | " to create real pauses
    const speakPart = (i: number) => { // speaks one part at a time
      if (runIdRef.current !== myRun) return; // stop if this run was cancelled
      if (i >= parts.length) { // all parts finished
        setActive(null); // stop bouncing
        setDone((prev) => ({ ...prev, [ex.label]: true })); // show the tip line
        return; // finish
      }
      const utter = new SpeechSynthesisUtterance(parts[i]); // create browser speech object
      utter.rate = ex.rate; // set speaking speed
      utter.pitch = ex.pitch; // set voice pitch
      utter.onend = () => { // runs when this part finishes speaking
        if (runIdRef.current !== myRun) return; // stop if cancelled
        if (i + 1 < parts.length) { // more parts left to speak
          timerRef.current = window.setTimeout(() => speakPart(i + 1), 600); // wait 600 ms then speak next part
        } else { // this was the last part
          setActive(null); // stop bouncing
          setDone((prev) => ({ ...prev, [ex.label]: true })); // show the tip line
        }
      }; // end of onend
      utter.onerror = () => { // handle speech errors cleanly
        if (runIdRef.current !== myRun) return; // stop if cancelled
        setActive(null); // stop bouncing
        setDone((prev) => ({ ...prev, [ex.label]: true })); // show the tip line
      }; // end of onerror
      window.speechSynthesis.speak(utter); // start speaking this part
    }; // end of speakPart
    speakPart(0); // start with the first part
  }; // end of handleTap

  return ( // render the title and avatar buttons
    <div className="space-y-3"> {/* stack title and examples */}
      <p className="text-base font-semibold">{title}</p> {/* demo title */}
      {!supported && <p className="text-xs opacity-85">Audio not supported on this browser</p>} {/* fallback note */}
      <div className="grid grid-cols-2 gap-3"> {/* two avatars side by side */}
        {examples.map((ex) => { // loop over wrong and right examples
          const isWrong = ex.label === "wrong"; // true for the wrong example
          const isActive = active === ex.label; // true while this avatar is speaking
          const showBubble = isActive || done[ex.label]; // show bubble while speaking or after
          const bubbleText = ex.text.replace(/ \| /g, " ⏸ "); // show pauses as ⏸ in the bubble
          return ( // one avatar column
            <div key={ex.label} className="flex flex-col items-center"> {/* center avatar and text */}
              <motion.button // tappable avatar button
                type="button" // prevent form submit
                onClick={() => handleTap(ex)} // tap to start or stop speech
                className="!mt-0 flex w-full flex-col items-center !rounded-2xl !bg-white/20 !p-3 !text-white hover:!bg-white/30" // translucent card button
                animate={isActive ? { y: [0, -8, 0], scale: [1, 1.08, 1] } : { y: 0, scale: 1 }} // bounce while speaking
                transition={isActive ? { duration: 0.6, repeat: Infinity } : { duration: 0.2 }} // repeat bounce until stopped
              >
                <span className="text-5xl">{isWrong ? "😵‍💫" : "😎"}</span> {/* cartoon emoji face */}
                <span className="mt-1 text-xs font-bold uppercase tracking-wide">{isWrong ? "Wrong way" : "Right way"}</span> {/* avatar label */}
              </motion.button>
              {showBubble && ( // speech bubble shown after tapping
                <div className="mt-2 w-full rounded-xl bg-white p-2.5 text-xs font-normal text-slate-800 shadow"> {/* white speech bubble */}
                  {bubbleText} {/* spoken text with ⏸ markers */}
                </div>
              )}
              {done[ex.label] && ( // tip shown after speaking finishes
                <p className="mt-1.5 text-center text-xs font-medium opacity-95">{ex.tip}</p> // helpful tip under avatar
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
} // end of VoiceDemoCard

function CardView({ card }: { card: Card }) { // shows ONE card (like when (card) in Kotlin)
  switch (card.kind) { // check which kind of card this is
    case "hook": // hook card
      return <p>{card.text}</p>; // show its text
    case "concept": // concept card
      return <p>{card.text}</p>; // show its text
    case "flip": // flip card
      return <FlipCard question={card.question} answer={card.answer} />; // use FlipCard
    case "saythis": // don't say / say this (or don't do / do this) card
      return <SayThisCard mode={card.mode} dont={card.dont} say={card.say} />; // use SayThisCard
    case "voicedemo": // voice demo card
      return <VoiceDemoCard title={card.title} examples={card.examples} />; // use VoiceDemoCard
    case "quiz": // quiz card
      return <QuizCard question={card.question} options={card.options} answerIndex={card.answerIndex} />; // use QuizCard
    case "tryit": // try it now card
      return <p>{card.task}</p>; // show the task
    case "recap": // recap card
      return <p>{card.text}</p>; // show the memory trick
  } // end of the switch
} // end of CardView

const kindStyle: Record<Card["kind"], { label: string; icon: string; bg: string }> = { // one style object per card kind (like a Map in Kotlin)
  hook: { label: "The problem", icon: "😬", bg: "from-rose-500 to-orange-500" }, // hook: warm red-orange
  concept: { label: "The idea", icon: "💡", bg: "from-amber-500 to-yellow-500" }, // concept: yellow
  flip: { label: "Flip card", icon: "🔄", bg: "from-sky-500 to-indigo-500" }, // flip: blue
  saythis: { label: "Don't say / Say this", icon: "🗣️", bg: "from-teal-500 to-emerald-500" }, // saythis: green
  voicedemo: { label: "Hear it", icon: "🎧", bg: "from-indigo-500 to-cyan-500" }, // voicedemo: indigo-cyan
  quiz: { label: "Quick quiz", icon: "🎯", bg: "from-purple-500 to-fuchsia-500" }, // quiz: purple
  tryit: { label: "Try it now", icon: "⚡", bg: "from-orange-500 to-red-500" }, // tryit: orange
  recap: { label: "Remember", icon: "🏆", bg: "from-pink-500 to-purple-600" }, // recap: pink
}; // end of kindStyle

const slide = { // how a card enters and leaves (like animation specs in Compose)
  enter: (d: number) => ({ x: d * 60, opacity: 0 }), // new card starts to the side, invisible
  center: { x: 0, opacity: 1 }, // new card rests in the middle, visible
  exit: (d: number) => ({ x: d * -60, opacity: 0 }), // old card leaves to the opposite side
}; // end of slide

type Props = { lesson: FlashLesson }; // the input: one flashcard lesson

export default function LessonPlayer({ lesson }: Props) { // the player component
  const [index, setIndex] = useState(0); // which card we are on
  const [dir, setDir] = useState(1); // slide direction: 1 = forward, -1 = back
  const [finished, setFinished] = useState(false); // true when the user clicks Finish
  const total = lesson.cards.length; // how many cards the lesson has
  const card = lesson.cards[index]; // the card we are on right now
  const isLast = index === total - 1; // true when on the last card
  const percent = finished ? 100 : ((index + 1) / total) * 100; // progress in percent (100% when finished)

  const go = (step: number) => { // move to another card
    setDir(step); // remember which way we are moving
    setIndex(index + step); // change the card index
  }; // end of go

  const replay = () => { // restart the lesson from card 1
    setFinished(false); // hide the finish screen
    setDir(-1); // slide direction back to start
    setIndex(0); // jump back to the first card
  }; // end of replay

  return ( // what shows on screen
    <div className="mx-auto max-w-md p-4"> {/* centred column, like a phone screen */}
      <h2 className="text-2xl font-bold">{lesson.title}</h2> {/* big lesson title */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-gray-200"> {/* grey progress track */}
        <motion.div className="h-full rounded-full bg-green-500" animate={{ width: `${percent}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} /> {/* green bar with a springy fill */}
      </div>
      <p className="mt-1 text-sm text-gray-500">{finished ? "All done" : `Card ${index + 1} of ${total}`}</p> {/* small counter */}

      <div className={`relative mt-4 min-h-[280px] overflow-hidden rounded-3xl bg-gradient-to-br ${finished ? "from-green-500 to-emerald-600" : kindStyle[card.kind].bg} p-6 text-white shadow-xl transition-colors`}> {/* card colour depends on finish state or card kind */}
        {finished ? ( // show the finish screen in place of the card
          <motion.div // fade in the finish screen
            initial={{ opacity: 0, scale: 0.95 }} // start slightly small
            animate={{ opacity: 1, scale: 1 }} // grow to full size
            className="flex min-h-[232px] flex-col items-center justify-center text-center" // center everything vertically and horizontally
          >
            <span className="text-5xl">🎉</span> {/* big celebration emoji */}
            <h3 className="mt-3 text-2xl font-bold">Lesson complete!</h3> {/* completion heading */}
            <p className="mt-1 text-base font-medium text-white/95">{lesson.title}</p> {/* lesson title */}
            <p className="mt-1 text-sm text-white/85">{total} cards done</p> {/* total cards completed */}
            <div className="mt-5 flex flex-wrap justify-center gap-3"> {/* action buttons row */}
              <button type="button" onClick={replay} className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-green-700 hover:bg-white/90">Replay lesson</button> {/* restart from card 1 */}
              <Link to="/learn" className="rounded-xl bg-white/20 px-4 py-2 text-sm font-semibold text-white hover:bg-white/30">Back to Learn</Link> {/* go back to Learn page */}
            </div>
          </motion.div>
        ) : ( // normal card view
          <AnimatePresence mode="wait" custom={dir} initial={false}> {/* lets the old card animate out before the new one comes in */}
            <motion.div // the sliding card content
              key={index} // new key = new card, which triggers the animation
              custom={dir} // pass the direction to the slide spec
              variants={slide} // use the enter / center / exit spec above
              initial="enter" // start in the enter state
              animate="center" // move to the center state
              exit="exit" // leave using the exit state
              transition={{ duration: 0.25 }} // animation length
            >
              <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">{kindStyle[card.kind].icon} {kindStyle[card.kind].label}</span> {/* pill with the card icon and type */}
              <div className="mt-4 text-lg font-medium [&_button]:mt-3 [&_button]:rounded-xl [&_button]:bg-white [&_button]:px-4 [&_button]:py-2 [&_button]:text-purple-700 [&_button:disabled]:opacity-70"> {/* text size + style every button inside */}
                <CardView card={card} /> {/* the current card content */}
              </div>
            </motion.div>
          </AnimatePresence>
        )}
        {(finished || card.kind === "recap") && <Confetti key={finished ? "done" : index} />} {/* confetti on recap card and finish screen */}
      </div>

      {!finished && ( // hide Back and Next buttons on the finish screen
        <div className="mt-4 flex justify-between"> {/* row for the two nav buttons */}
          <motion.button whileTap={{ scale: 0.92 }} className="rounded-xl border px-5 py-2 disabled:opacity-40" onClick={() => go(-1)} disabled={index === 0}>Back</motion.button> {/* back button with a press effect */}
          <motion.button whileTap={{ scale: 0.92 }} className="rounded-xl bg-green-600 px-5 py-2 text-white" onClick={() => (isLast ? setFinished(true) : go(1))}>{isLast ? "Finish" : "Next"}</motion.button> {/* Finish on last card, Next otherwise */}
        </div>
      )}
    </div>
  );
}
