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
        <p>{picked === answerIndex ? "Correct!" : "Not quite. Right answer: " + options[answerIndex]}</p> // compare tapped index with the right index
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
      return <div><p>Don't say: {card.dont}</p><p>Say this: {card.say}</p></div>; // show both lines
    case "quiz": // quiz card
      return <QuizCard question={card.question} options={card.options} answerIndex={card.answerIndex} />; // use the QuizCard above
    case "tryit": // try it now card
      return <p>Try it now: {card.task}</p>; // show the task
    case "recap": // recap card
      return <p>{card.text}</p>; // show the memory trick
  } // end of the switch
} // end of CardView

type Props = { lesson: FlashLesson }; // the input: one flashcard lesson

export default function LessonPlayer({ lesson }: Props) { // the player component
  const [index, setIndex] = useState(0); // which card we are on, starting at 0
  const total = lesson.cards.length; // how many cards the lesson has
  const card = lesson.cards[index]; // the card we are on right now

  return ( // what shows on screen
    <div> {/* outer box */}
      <h2>{lesson.title}</h2> {/* the lesson title */}
      <p>Card {index + 1} of {total}</p> {/* shows "Card 1 of 7" */}
      <CardView key={index} card={card} /> {/* key={index} resets the flip/quiz memory on every new card */}
      <button onClick={() => setIndex(index - 1)} disabled={index === 0}>Back</button> {/* go back, greyed out on card 1 */}
      <button onClick={() => setIndex(index + 1)} disabled={index === total - 1}>Next</button> {/* go forward, greyed out on card 7 */}
    </div>
  );
}