import { useState } from "react"; // import useState, React's built-in memory for a component
import type { FlashLesson } from "../../data/learnTypes"; // import our lesson type

type Props = { lesson: FlashLesson }; // the input: one flashcard lesson

export default function LessonPlayer({ lesson }: Props) { // the component (like a @Composable fun)
  const [index, setIndex] = useState(0); // remembers which card we are on, starting at 0 (like remember { mutableStateOf(0) })
  const total = lesson.cards.length; // how many cards the lesson has
  const card = lesson.cards[index]; // the card we are on right now

  return ( // what shows on screen
    <div> {/* outer box, like a Column */}
      <h2>{lesson.title}</h2> {/* the lesson title */}
      <p>Card {index + 1} of {total}</p> {/* shows "Card 1 of 7" (index starts at 0, so we add 1) */}
      <p>Type: {card.kind}</p> {/* shows the kind of the current card, for now */}
      <button onClick={() => setIndex(index - 1)} disabled={index === 0}>Back</button> {/* go back one card, greyed out on the first card */}
      <button onClick={() => setIndex(index + 1)} disabled={index === total - 1}>Next</button> {/* go forward one card, greyed out on the last card */}
    </div>
  );
}