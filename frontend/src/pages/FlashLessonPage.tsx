import { useParams, Link } from "react-router-dom"; // useParams reads the id from the address, Link goes to another page
import { flashLessons } from "@/data/flashLessons"; // our 12 flashcard lessons
import LessonPlayer from "@/components/learn/LessonPlayer"; // our flashcard player

export default function FlashLessonPage() { // the page that shows one flashcard lesson
  const { id } = useParams(); // read the lesson id from the address, like /learn/flash/seven-cs
  const lesson = flashLessons.find((l) => l.id === id); // find the lesson with that id

  if (!lesson) { // if no lesson has that id
    return ( // show a simple message
      <div className="p-8 text-center"> {/* centred box */}
        <p>Lesson not found.</p> {/* the message */}
        <Link to="/learn" className="text-green-600 underline">Back to Learn</Link> {/* link back to the Learn page */}
      </div>
    );
  }

  return ( // show the player
    <div className="p-4"> {/* page padding */}
      <Link to="/learn" className="text-sm text-gray-500">← Back to Learn</Link> {/* small back link above the player */}
      <LessonPlayer key={lesson.id} lesson={lesson} /> {/* key resets the player when the lesson changes */}
    </div>
  );
}