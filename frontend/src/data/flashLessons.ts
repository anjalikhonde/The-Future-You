import type { FlashLesson } from "./learnTypes"; // import our lesson type

export const flashLessons: FlashLesson[] = [ // the list of all flashcard lessons
  { // Lesson 1 starts
    id: "tongue-twisters", // slug id
    title: "Tongue Twisters", // lesson name
    level: "easy", // difficulty
    minutes: 3, // estimated time
    cards: [ // the 7 cards
      { kind: "hook", text: "Your first sentence sounds mumbled, and the rest of the talk never recovers." }, // card 1
      { kind: "concept", text: "Warm up your tongue before you speak, just like you stretch before a run." }, // card 2
      { kind: "flip", question: "How many times do you repeat each twister?", answer: "5 times. Start slow, then get faster." }, // card 3
      { kind: "saythis", dont: "Walk into a presentation cold.", say: "Say \"Unique New York\" 5 times first." }, // card 4
      { kind: "quiz", question: "Why do tongue twisters help?", options: ["They make your voice louder.", "They activate the muscles of your tongue.", "They teach grammar."], answerIndex: 1 }, // card 5
      { kind: "tryit", task: "Say \"Red lorry, yellow lorry\" 5 times, getting faster without slipping." }, // card 6
      { kind: "recap", text: "Warm up, then speak. Twisters: Unique New York, Red lorry yellow lorry, I scream you scream we all scream for ice cream." }, // card 7
    ], // end of cards
  }, // Lesson 1 ends
  { // Lesson 2 starts
    id: "seven-cs", // slug id
    title: "The 7 Cs of Communication", // lesson name
    level: "easy", // difficulty
    minutes: 3, // estimated time
    cards: [ // the 7 cards
      { kind: "hook", text: "You explained everything, and the listener is still confused." }, // card 1
      { kind: "concept", text: "Completeness, Conciseness, Consideration, Clarity, Concreteness, Courtesy, Correctness. Check your message against all 7." }, // card 2
      { kind: "flip", question: "Which C means giving facts and examples instead of vague words?", answer: "Concreteness." }, // card 3
      { kind: "saythis", dont: "\"Send it sometime.\"", say: "\"Please send the report by 5 pm today. Thank you.\"" }, // card 4
      { kind: "quiz", question: "Which C is missing in \"Give me the notes now\"?", options: ["Courtesy.", "Correctness.", "Concreteness."], answerIndex: 0 }, // card 5 (A = 0)
      { kind: "tryit", task: "Take a message you wrote today and find one C you can improve." }, // card 6
      { kind: "recap", text: "The 7 Cs are your checklist before you speak or write." }, // card 7
    ], // end of cards
  }, // Lesson 2 ends
  { // Lesson 3 starts
    id: "starting-a-conversation", // slug id
    title: "Starting a Conversation", // lesson name
    level: "easy", // difficulty
    minutes: 3, // estimated time
    cards: [ // the 7 cards
      { kind: "hook", text: "You said \"hi\", and then you had nothing to say." }, // card 1
      { kind: "concept", text: "Skip the boring small talk. Find something you both share, then build on it." }, // card 2
      { kind: "flip", question: "What is a \"me-too\"?", answer: "Something you and the other person both have in common, like the same class or hobby." }, // card 3
      { kind: "saythis", dont: "\"Nice shirt.\"", say: "\"You have a really warm smile. It made me feel comfortable.\"" }, // card 4
      { kind: "quiz", question: "Which is the best opener?", options: ["\"What are your marks?\"", "\"This room is so cold, how do you stay focused here?\"", "\"What is your salary?\""], answerIndex: 1 }, // card 5 (B = 1)
      { kind: "tryit", task: "Start a chat with one new person today. Find one me-too and give one unique compliment." }, // card 6
      { kind: "recap", text: "Me-too, unique compliment, ask an opinion, and be present with eye contact." }, // card 7
    ], // end of cards
  }, // Lesson 3 ends
  { // Lesson 4 starts
    id: "eye-contact-body-language", // slug id
    title: "Eye Contact and Body Language", // lesson name
    level: "medium", // difficulty
    minutes: 3, // estimated time
    cards: [ // the 7 cards
      { kind: "hook", text: "Your words say confident, but your body says nervous." }, // card 1
      { kind: "concept", text: "Body language shows what people really feel, and helps you understand what they want to say." }, // card 2
      { kind: "flip", question: "Where do your eyes go when you speak to a group?", answer: "Right, left, and center, so everyone feels included." }, // card 3
      { kind: "saythis", dont: "Look at the floor, hide your hands, fidget.", say: "Spine straight, hands visible, face relaxed." }, // card 4
      { kind: "quiz", question: "Which one is a power posture?", options: ["Slouching with hands in pockets.", "Spine straight, hands moving and visible.", "Arms crossed tightly."], answerIndex: 1 }, // card 5 (B = 1)
      { kind: "tryit", task: "Record a 30-second video of yourself speaking. Check your spine, hands, face and eyes." }, // card 6
      { kind: "recap", text: "Spine, hands, face, eyes." }, // card 7
    ], // end of cards
  }, // Lesson 4 ends
]; // end of the lessons list