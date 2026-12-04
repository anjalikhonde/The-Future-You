import { useState } from "react"; // useState = memory for a component (like remember { mutableStateOf })
import type { FlashLesson, Card } from "../../data/learnTypes"; // import our lesson type and card type

function FlipCard({ question, answer }: { question: string; answer: string }) { // flip card: shows question, then answer
  const [flipped, setFlipped] = useState(false); // remembers if the card is flipped, starts as not flipped
  return ( // what shows on screen
    <div> {/* outer box */}
      <p>{flipped ? answer : question}</p> {/* show the answer if flipped, otherwise the question */}
      <button onClick={() => setFlipped(!flipped)}>{flipped ? "Show question" : "Flip to see answer"}</button> {/* toggles flipped true/false */}
    </div>
  );
} // end of FlipCard

function QuizCard({ question, options, answerIndex }: { question: string; options: string[]; answerIndex: number }) { // quiz card
  const [picked, setPicked] = useState<number | null>(null); // remembers which option was tapped, null = none yet
  return ( // what shows on screen
    <div> {/* outer box */}
      <p>{question}</p> {/* the quiz question */}
      {options.map((option, i) => ( // loop over every option, i = its position (0, 1, 2)
        <div key={i}> {/* key helps React tell the rows apart */}
          <button onClick={() => setPicked(i)} disabled={picked !== null}>{option}</button> {/* tap to answer, locked after the first tap */}
        </div>
      ))}
      {picked !== null && ( // only show the result after an option was tapped
        <p className="mt-3 font-bold">{picked === answerIndex ? "Correct!" : "Not quite. Right answer: " + options[answerIndex]}</p> // compare tapped index with the right index
      )}
    </div>
  );
} // end of QuizCard

function CardView({ card }: { card: Card }) { // shows ONE card (like when (card) in Kotlin)
  switch (card.kind) { // check which kind of card this is
    case "hook": // hook card
      return <p>{card.text}</p>; // show its text
    case "concept": // concept card
      return <p>{card.text}</p>; // show its text
    case "flip": // flip card
      return <FlipCard question={card.question} answer={card.answer} />; // use the FlipCard above
    case "saythis": // don't say / say this card
      return <div><p>Don't say: {card.dont}</p><p className="mt-3">Say this: {card.say}</p></div>; // show both lines
    case "quiz": // quiz card
      return <QuizCard question={card.question} options={card.options} answerIndex={card.answerIndex} />; // use the QuizCard above
    case "tryit": // try it now card
      return <p>{card.task}</p>; // show the task (the pill above already says "Try it now")
    case "recap": // recap card
      return <p>{card.text}</p>; // show the memory trick
  } // end of the switch
} // end of CardView

const kindLabels: Record<string, string> = { // pretty name for each card kind
  hook: "The problem", // hook card label
  concept: "The idea", // concept card label
  flip: "Flip card", // flip card label
  saythis: "Don't say / Say this", // saythis card label
  quiz: "Quick quiz", // quiz card label
  tryit: "Try it now", // tryit card label
  recap: "Remember", // recap card label
}; // end of the labels

type Props = { lesson: FlashLesson }; // the input: one flashcard lesson

export default function LessonPlayer({ lesson }: Props) { // the player component
  const [index, setIndex] = useState(0); // which card we are on, starting at 0
  const total = lesson.cards.length; // how many cards the lesson has
  const card = lesson.cards[index]; // the card we are on right now
  const percent = ((index + 1) / total) * 100; // how far through the lesson we are, in percent

  return ( // what shows on screen
    <div className="mx-auto max-w-md p-4"> {/* centred column, like a phone screen */}
      <h2 className="text-2xl font-bold">{lesson.title}</h2> {/* big lesson title */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-gray-200"> {/* grey progress track */}
        <div className="h-full rounded-full bg-green-500 transition-all duration-500" style={{ width: `${percent}%` }} /> {/* green bar that fills smoothly */}
      </div>
      <p className="mt-1 text-sm text-gray-500">Card {index + 1} of {total}</p> {/* small counter under the bar */}

      <div className="mt-4 min-h-[260px] rounded-3xl bg-gradient-to-br from-purple-500 to-pink-500 p-6 text-white shadow-xl"> {/* big gradient card */}
        <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">{kindLabels[card.kind]}</span> {/* small pill with the card type */}
        <div className="mt-4 text-lg font-medium [&_button]:mt-3 [&_button]:rounded-xl [&_button]:bg-white [&_button]:px-4 [&_button]:py-2 [&_button]:text-purple-700 [&_button:disabled]:opacity-70"> {/* text size + style every button inside the card */}
          <CardView key={index} card={card} /> {/* key={index} resets flip/quiz memory on every new card */}
        </div>
      </div>

      <div className="mt-4 flex justify-between"> {/* row for the two nav buttons */}
        <button className="rounded-xl border px-5 py-2 disabled:opacity-40" onClick={() => setIndex(index - 1)} disabled={index === 0}>Back</button> {/* back button, faded on card 1 */}
        <button className="rounded-xl bg-green-600 px-5 py-2 text-white disabled:opacity-40" onClick={() => setIndex(index + 1)} disabled={index === total - 1}>Next</button> {/* next button, faded on the last card */}
      </div>
    </div>
  );
}