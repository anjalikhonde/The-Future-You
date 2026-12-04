import type { FlashLesson } from "../../data/learnTypes"; // import our new lesson type
type Props = { lesson: FlashLesson }; // the input: one flashcard lesson
export default function LessonPlayer({ lesson }: Props) { // the component itself (like a @Composable fun)
  return ( // what the component shows on screen
    <div> {/* outer box, like a Column in Compose */}
      <h2>{lesson.title}</h2> {/* shows the lesson title, like a Text() */}
      <p>{lesson.cards.length} cards</p> {/* shows how many cards the lesson has */}
    </div>
  );
}