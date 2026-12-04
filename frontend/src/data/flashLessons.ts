import type { FlashLesson } from "./learnTypes"; // import our lesson type from the file next to this one

export const flashLessons: FlashLesson[] = [ // the list of all flashcard lessons (like listOf(...) in Kotlin)
  { // Lesson 1 starts here
    id: "tongue-twisters", // slug used later for navigation
    title: "Tongue Twisters", // name shown on the Learn page
    level: "easy", // difficulty level
    minutes: 3, // estimated time in minutes
    cards: [ // the 7 cards, in order
      { kind: "hook", text: "Your first sentence sounds mumbled, and the rest of the talk never recovers." }, // Card 1: hook
      { kind: "concept", text: "Warm up your tongue before you speak, just like you stretch before a run." }, // Card 2: concept
      { kind: "flip", question: "How many times do you repeat each twister?", answer: "5 times. Start slow, then get faster." }, // Card 3: flip card
      { kind: "saythis", dont: "Walk into a presentation cold.", say: "Say \"Unique New York\" 5 times first." }, // Card 4: don't / say this
      { kind: "quiz", question: "Why do tongue twisters help?", options: ["They make your voice louder.", "They activate the muscles of your tongue.", "They teach grammar."], answerIndex: 1 }, // Card 5: quiz (index 1 = second option)
      { kind: "tryit", task: "Say \"Red lorry, yellow lorry\" 5 times, getting faster without slipping." }, // Card 6: try it now
      { kind: "recap", text: "Warm up, then speak. Twisters: Unique New York, Red lorry yellow lorry, I scream you scream we all scream for ice cream." }, // Card 7: recap
    ], // end of the cards list
  }, // Lesson 1 ends here
]; // end of the lessons list
