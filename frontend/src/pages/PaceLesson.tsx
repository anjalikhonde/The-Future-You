// Lesson 2: finding your pace. Step 0 is the Hook slider, step 1 is the pauses game, and steps 2-3 complete it.
import { useEffect, useState } from 'react'; // useState remembers values; useEffect runs code after render
import { Link } from 'react-router-dom'; // Link changes pages inside the app without a full reload
import { AppLayout } from '@/components/AppLayout'; // the frame: top bar + sidebar
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'; // ready-made card pieces
import { Button } from '@/components/ui/button'; // ready-made button
import { cn } from '@/lib/utils'; // cn joins class names and lets us swap colours per state

// One piece of the practice sentence: a plain word, or a gap where a pause could go
type PaceToken = { type: 'word'; text: string } | { type: 'gap'; good: boolean }; // union of the two token shapes

// The sentence in order; good = true marks a gap at a full thought boundary
const tokens: PaceToken[] = [ // the practice sentence broken into words and gaps
  { type: 'word', text: 'Hello' }, // first word
  { type: 'word', text: 'everyone' }, // second word
  { type: 'gap', good: true }, // natural pause after the greeting
  { type: 'word', text: 'today' }, // word
  { type: 'word', text: 'I' }, // word
  { type: 'word', text: 'want' }, // word
  { type: 'word', text: 'to' }, // word
  { type: 'word', text: 'talk' }, // word
  { type: 'word', text: 'about' }, // word
  { type: 'word', text: 'our' }, // word
  { type: 'gap', good: false }, // bad pause: it splits "our project"
  { type: 'word', text: 'project' }, // word
  { type: 'gap', good: true }, // natural pause after the subject
  { type: 'word', text: 'it' }, // word
  { type: 'word', text: 'helps' }, // word
  { type: 'word', text: 'students' }, // word
  { type: 'word', text: 'practise' }, // word
  { type: 'word', text: 'speaking' }, // word
  { type: 'gap', good: true }, // natural pause between two ideas
  { type: 'word', text: 'and' }, // word
  { type: 'word', text: 'it' }, // word
  { type: 'word', text: 'gives' }, // word
  { type: 'word', text: 'instant' }, // word
  { type: 'word', text: 'feedback.' }, // final word
]; // end of the practice sentence

// 4 progress phases shown as dots under the header, in order (same labels as the pace lesson flow)
const progressLabels = ['Hook', 'Spot pauses', 'Speak', 'Reward']; // one dot + label per phase

// The exact sentence read in the new hook screen at three speeds
const hookSentence = 'Today I want to talk about how our app helps students practise speaking.'; // shown word by word in each card
const hookWords = hookSentence.split(' '); // one array entry per word, in order

// One hook card's speed: display name, words-per-minute, and per-word reveal delay in ms
type HookSpeedName = 'Slow' | 'Medium' | 'Fast'; // the three speed labels
const hookSpeeds: { name: HookSpeedName; wpm: number; delay: number }[] = [ // three speeds for the hook
  { name: 'Slow', wpm: 90, delay: 670 }, // Slow ~90 wpm; one word every 0.67s
  { name: 'Medium', wpm: 150, delay: 400 }, // Medium ~150 wpm; one word every 0.4s
  { name: 'Fast', wpm: 220, delay: 270 }, // Fast ~220 wpm; one word every 0.27s
]; // end of hookSpeeds

const PaceLesson = () => { // the page: a function that returns UI
  const [wpm, setWpm] = useState(150); // wpm = current slider value (words per minute), starts at a comfortable 150
  const [step, setStep] = useState(-1); // step = which part of the lesson we show; starts at -1 = new hook screen; old screens keep 0..3
  const [tappedGaps, setTappedGaps] = useState<number[]>([]); // indexes of the gaps the learner has tapped (starts empty)
  const [choice, setChoice] = useState<'A' | 'B' | null>(null); // choice = which option was picked on the final question (starts none)
  // hook screen state (step === -1): which speed is picked, which card is playing, how many words are revealed
  const [hookChoice, setHookChoice] = useState<HookSpeedName | null>(null); // which speed the user said was easiest (starts none)
  const [playingSpeed, setPlayingSpeed] = useState<HookSpeedName | null>(null); // which card is currently playing; null = nothing playing; only one at a time
  const [revealedCount, setRevealedCount] = useState(0); // how many words of hookSentence are shown in the playing card
  const isTooSlow = wpm < 110; // below the comfortable band
  const isTooFast = wpm > 160; // above the comfortable band
  // friendly one-sentence message that changes with the value; same isTooSlow / isTooFast logic + colours
  const paceMessage = isTooSlow
    ? 'Too slow — speed up a little; people can lose the thread.' // below 110: encourage a bit faster
    : isTooFast
      ? 'Too fast — slow down; people cannot keep up.' // above 160: encourage slower
      : 'Good pace — steady and clear; people can follow you.'; // 110 to 160: praise
  const goodFound = tokens.filter((t, i) => t.type === 'gap' && t.good && tappedGaps.includes(i)).length; // correct pauses tapped
  const goodTotal = tokens.filter((t) => t.type === 'gap' && t.good).length; // how many correct pauses exist (3)
  const wrongTaps = tokens.filter((t, i) => t.type === 'gap' && !t.good && tappedGaps.includes(i)).length; // bad gaps tapped
  const earnedThree = wrongTaps === 0 && choice === 'B'; // both conditions met
  const earnedTwo = (wrongTaps === 0) !== (choice === 'B'); // exactly one condition met
  const stars = earnedThree ? 3 : earnedTwo ? 2 : 1; // 3 for both, 2 for one, otherwise 1
  const xp = 10 + 5 * stars; // base 10 XP plus 5 per star

  useEffect(() => { // runs after render whenever step changes
    if (step !== 3) return; // only save when the lesson is finished
    try { // storage can throw (private mode, quota), so guard it
      localStorage.setItem('learn:finding-your-pace', JSON.stringify({ done: true, stars, xp })); // save the result
    } catch { // ignore storage errors so the page never crashes
      // nothing to do: the lesson still works without saved progress
    } // end of try/catch
  }, [step, stars, xp]); // re-run if the step or the result changes

  // which of the 4 progress dots matches the current screen; steps -1 and 0 both highlight "Hook"
  const activeDot = // computed every render from step
    step === -1 ? 0 : // new hook screen -> "Hook"
    step === 0 ? 0 : // slider hook -> "Hook"
    step === 1 ? 1 : // pauses screen -> "Spot pauses"
    step === 2 ? 2 : // speaking choice -> "Speak"
    3; // lesson complete -> "Reward"

  // word-by-word reveal for the hook; setInterval inside useEffect, cleaned up; only one card plays at a time
  useEffect(() => { // runs whenever which card is playing changes
    if (playingSpeed === null) return; // nothing playing -> no timer
    const speed = hookSpeeds.find((s) => s.name === playingSpeed); // find the active speed's delay
    const delay = speed ? speed.delay : 400; // per-word delay in ms; safe default
    const id = setInterval(() => { // reveal one more word on each tick
      setRevealedCount((c) => { // read current count safely
        const next = c + 1; // reveal one more word
        if (next >= hookWords.length) { // reached the end...
          clearInterval(id); // ...stop the timer
          setPlayingSpeed(null); // ...and mark nothing playing
          return hookWords.length; // show the full sentence
        }
        return next; // otherwise show one more word
      }); // end of count update
    }, delay); // tick at the chosen words-per-minute
    return () => clearInterval(id); // cleanup: always clear the interval to avoid leaks
  }, [playingSpeed]); // re-run when the playing card changes

  const toggleGap = (index: number) => { // called when a gap is clicked
    setTappedGaps((prev) => (prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index])); // remove it if already tapped, otherwise add it
  }; // end of toggleGap

  return ( // what to draw
    <AppLayout>
      {/* AppLayout puts everything below into the main area (this is {children}) */}
      <div className="mx-auto max-w-xl">
        {/* centred column, not too wide */}
        {/* always-on header at top of lesson; styled like FillerWordsLesson */}
        <div className="mb-3 rounded-lg border bg-card p-4 shadow-sm">
          {/* small always-on header card; shadcn-style */}
          <p className="text-sm font-semibold tracking-tight">Lesson 2 · Finding Your Pace</p> {/* header title, exact wording */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2" aria-label="Lesson progress">
            {/* row of 4 progress dots; wraps on small screens to stay mobile friendly */}
            {progressLabels.map((label, index) => ( // one dot + label per phase
              <div key={label} className="flex items-center gap-1.5">
                {/* keeps each dot with its label */}
                <span
                  aria-hidden="true" // label already names the phase; hide dot from screen readers
                  className={cn( // combine classes with cn
                    'h-2.5 w-2.5 rounded-full', // small circle
                    index === activeDot ? 'bg-primary' : 'bg-muted-foreground/30', // current step highlighted; others dimmed
                  )} // end of class list
                /> {/* end of dot */}
                <span className={cn('text-xs', index === activeDot ? 'font-medium text-foreground' : 'text-muted-foreground')}>
                  {/* phase label; current step emphasised */}
                  {label} {/* phase name */}
                </span> {/* end of label */}
                {/* end of dot + label pair */}
              </div>
            ))} {/* end of dots row */}
          </div> {/* end of dots container */}
        </div> {/* end of always-on header */}
        {step === -1 && ( // new hook screen before the slider; old screens keep steps 0..3
          <Card>
            {/* one white card, shadcn styling */}
            <CardHeader>
              {/* title + one line under it */}
              <CardTitle>Feel the pace</CardTitle> {/* hook title, exact wording */}
              <p className="text-sm text-muted-foreground">Same sentence, three speeds. Tap Play on each one.</p> {/* one-line instruction, exact wording */}
            </CardHeader>
            <CardContent>
              {/* three speed cards; wraps on mobile */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {/* one card per speed */}
                {hookSpeeds.map((speed) => ( // Slow / Medium / Fast
                  <div key={speed.name} className="rounded-lg border p-3">
                    {/* card: label + Play + revealed words */}
                    <p className="text-sm font-semibold">{speed.name}</p> {/* speed name */}
                    <p className="mt-1 text-xs text-muted-foreground">~{speed.wpm} words per minute</p> {/* show the speed */}
                    {/* Play button; starts this card only; stops any other card; no audio */}
                    <Button
                      type="button" // plain button, no form submit
                      variant="outline" // secondary look
                      className="mt-2 w-full" // full width, mobile friendly
                      onClick={() => { setPlayingSpeed(speed.name); setRevealedCount(0); }} // start THIS card; only one plays at a time
                    >
                      {/* play label */}
                      Play {/* button label */}
                    </Button>
                    {/* the sentence appears word by word in this card */}
                    <p className="mt-3 min-h-[3rem] text-sm leading-6 text-muted-foreground" aria-live="polite">
                      {/* revealed words so far; empty until played */}
                      {playingSpeed === speed.name ? hookWords.slice(0, revealedCount).join(' ') : ''} {/* words shown only in the active card */}
                    </p>
                  </div>
                ))} {/* end of speed cards */}
              </div>
              {/* ask which speed was easiest, below the cards */}
              <p className="mt-6 text-center font-medium">Which one was easiest to follow?</p> {/* question, exact wording */}
              {/* three answer buttons; Slow/Medium/Fast; sets hookChoice */}
              <div className="mt-3 grid grid-cols-3 gap-2">
                {/* one button per speed */}
                {hookSpeeds.map((speed) => ( // answer buttons
                  <Button
                    key={speed.name} // stable key
                    type="button" // plain button
                    variant={hookChoice === speed.name ? 'secondary' : 'outline'} // highlight the picked one
                    className="w-full" // full width
                    onClick={() => setHookChoice(speed.name)} // remember which speed felt easiest
                  >
                    {/* button label */}
                    {speed.name} {/* Slow / Medium / Fast */}
                  </Button>
                ))} {/* end of answer buttons */}
              </div>
              {hookChoice !== null && ( // feedback only after a pick
                <p className={hookChoice === 'Medium' ? 'mt-3 text-sm text-green-600' : 'mt-3 text-sm text-amber-600'}>
                  {/* green for Medium; amber for Slow/Fast nudge; one friendly sentence */}
                  {hookChoice === 'Medium'
                    ? "Right! Not too slow, not too fast: that's the comfortable zone." // Medium is correct
                    : 'Not quite — kindly try Medium next: not too slow, not too fast, which is the comfortable zone.'} {/* kind nudge toward Medium + why */}
                </p>
              )}
              {hookChoice !== null && ( // Next appears after a pick
                <Button className="mt-4 w-full" onClick={() => setStep(0)}>
                  {/* goes to the slider screen; step 0 unchanged */}
                  Next {/* button label */}
                </Button>
              )}
            </CardContent>
          </Card>
        )}
        {step === 0 && ( // only show this block while we are on step 0
          <Card>
            {/* one white card */}
            <CardHeader>
              <CardTitle>Find your pace</CardTitle>
              {/* the card heading */}
              {/* short intro under the title, exact wording */}
              <p className="text-sm text-muted-foreground">
                {/* one-line explanation of pace + reassurance nothing is recorded */}
                Pace is how fast you speak, measured in words per minute. Too fast and people lose you. Too slow and they get bored. Nothing is recorded here, just guess your own pace.
                {/* the intro text, exact wording */}
              </p>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Drag the slider: how fast do you speak, in words per minute?</p>
              {/* the instruction line */}
              {/* small label so the big number isn't a random number */}
              <p className="my-6 text-center text-sm text-muted-foreground">Words per minute</p> {/* label for the big number, exact wording */}
              <div className={cn('-mt-4 text-center text-6xl font-bold', isTooSlow ? 'text-amber-600' : isTooFast ? 'text-red-600' : 'text-green-600')}>
                {/* the big number, coloured by pace; same isTooSlow / isTooFast + colours */}
                {wpm}
                {/* the current words per minute */}
              </div>
              {/* progress bar matching the real 110-160 band; outer not clipped so the marker can overflow */}
              <div className="relative mt-6 h-3 w-full">
                {/* track + zone + current fill, clipped to a rounded shape */}
                <div className="absolute inset-0 overflow-hidden rounded-full bg-muted">
                  {/* grey track */}
                  {/* existing current-value green fill; width formula unchanged; keep bg-green-500 */}
                  <div className="h-full bg-green-500 transition-all" style={{ width: `${Math.round(((wpm - 60) / 200) * 100)}%` }} /> {/* fills as wpm goes 60 to 260; width formula unchanged */}
                  {/* comfortable zone: 110 to 160 highlighted; left=25%, width=25% on the 60-260 track */}
                  <div className="absolute inset-y-0 rounded-full bg-green-200" style={{ left: '25%', width: '25%' }} /> {/* marks the comfortable band */}
                </div>
                {/* current value as a moving marker; same (wpm-60)/200 position, clamped 0-100 */}
                <span
                  aria-hidden="true" // decorative; the number + slider already convey the value
                  className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary shadow transition-all" // round knob
                  style={{ left: `${Math.min(100, Math.max(0, Math.round(((wpm - 60) / 200) * 100)))}%` }} // moving position, same (wpm-60)/200 formula, clamped
                /> {/* end of current-value marker */}
              </div>
              <input
                type="range" // a slider
                min={60} // slowest pace
                max={260} // fastest pace
                value={wpm} // the slider shows our remembered value
                onChange={(e) => setWpm(Number(e.target.value))} // when dragged, remember the new value as a number
                className="mt-6 w-full" // spacing on top, full width
              />
              <p className={cn('mt-2 text-center font-medium', isTooSlow ? 'text-amber-600' : isTooFast ? 'text-red-600' : 'text-green-600')}>
                {/* friendly one-sentence message, coloured amber / green / red; same isTooSlow / isTooFast + colours */}
                {paceMessage}
                {/* too slow / good pace / too fast, one short sentence each */}
              </p>
              <p className="mt-1 text-center text-sm text-muted-foreground">
                {/* the explanation line */}
                110 to 160 words per minute is a comfortable speaking pace.
                {/* why the band matters */}
              </p>
              <Button className="mt-6 w-full" onClick={() => setStep(1)}>
                {/* button that moves us to step 1 */}
                Next: keep a steady beat
                {/* the button label */}
              </Button>
            </CardContent>
          </Card>
        )}
        {step === 1 && ( // only show this block while we are on step 1
          <Card>
            {/* one white card */}
            <CardHeader>
              <CardTitle>Tap the pauses</CardTitle>
              {/* the card heading */}
              {/* clearer instruction, exact wording */}
              <p className="text-sm text-muted-foreground">Tap the / marks where you would pause. Pause after a full thought, not in the middle of one.</p>
              {/* tells the user what to tap + where pauses belong */}
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-center gap-1.5 text-lg leading-8">
                {/* the sentence, words and gaps wrap like text */}
                {tokens.map((token, index) => ( // one element per token
                  token.type === 'word' ? ( // plain text for words
                    <span key={index}>{token.text}</span> // the word itself
                  ) : ( // a clickable gap for pauses
                    <button
                      key={index} // React needs a stable key
                      type="button" // plain button, no form submit
                      aria-label={`Gap ${index}`} // helpful name for screen readers
                      aria-pressed={tappedGaps.includes(index)} // announces whether it is tapped
                      onClick={() => toggleGap(index)} // tap toggles this gap
                      className={cn(
                        // bigger tap area (mobile), soft border + background, hover/pressed + focus states, rounded
                        'inline-flex h-9 w-9 items-center justify-center rounded-md border text-base font-medium transition-all', // larger square, smooth
                        'hover:border-primary hover:bg-accent active:scale-95', // hover + pressed feedback
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2', // keyboard focus ring
                        tappedGaps.includes(index) // has the learner tapped it?
                          ? token.good
                            ? 'border-green-600 bg-green-100 text-green-900' // tapped and good: green
                            : 'border-red-600 bg-red-100 text-red-900' // tapped and not good: red
                          : 'border-input bg-muted text-muted-foreground hover:text-foreground' // untapped: soft grey border + background
                      )}
                    >
                      {/* the gap marker */}
                      /
                      {/* shows the slash */}
                    </button>
                  ) // end of word or gap
                ))}
              </div>
              {/* small legend under the sentence; wraps on mobile */}
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground" aria-label="Pause legend">
                {/* legend row */}
                <span className="inline-flex items-center gap-1.5">
                  {/* grey entry */}
                  <span aria-hidden="true" className={cn('h-3 w-3 rounded border', 'border-input bg-muted')} /> {/* grey swatch matching untapped gaps */}
                  grey = not tapped {/* label for grey */}
                </span> {/* end grey entry */}
                <span className="inline-flex items-center gap-1.5">
                  {/* green entry */}
                  <span aria-hidden="true" className={cn('h-3 w-3 rounded border', 'border-green-600 bg-green-100')} /> {/* green swatch matching good pauses */}
                  green = good pause {/* label for green */}
                </span> {/* end green entry */}
                <span className="inline-flex items-center gap-1.5">
                  {/* red entry */}
                  <span aria-hidden="true" className={cn('h-3 w-3 rounded border', 'border-red-600 bg-red-100')} /> {/* red swatch matching wrong-place pauses */}
                  red = pause in the wrong place {/* label for red */}
                </span> {/* end red entry */}
              </div>
              <p className="mt-4 text-sm font-medium">{goodFound}/{goodTotal} pauses found</p>
              {/* how many correct pauses were tapped */}
              {wrongTaps > 0 && ( // only show when a bad gap was tapped; uses existing wrongTaps
                <> {/* group the existing warning + the new friendly explanation */}
                  <p className="text-sm text-red-600">
                    {/* red warning line */}
                    {wrongTaps === 1 // singular wording for one wrong tap
                      ? '1 wrong tap: a pause there breaks the phrase.' // message for exactly one wrong tap
                      : `${wrongTaps} wrong taps: those pauses break the phrase.`} {/* message for two or more */}
                  </p>
                  {/* short message: why this gap is wrong + that wrong taps can cost stars */}
                  <p className="mt-1 text-sm text-red-600">Don't split 'our project'. Pause after a full thought. Wrong taps can cost stars.</p> {/* reason + star-cost note */}
                </>
              )}
              <p className="mt-2 text-sm text-muted-foreground">Pause after a full thought, not in the middle of one.</p>
              {/* the explanation line */}
              <div className="mt-6 flex gap-2">
                {/* row holding Next and Back */}
                <Button className="flex-1" disabled={goodFound < goodTotal} onClick={() => setStep(2)}>
                  {/* next step; disabled until all good gaps are tapped */}
                  Next
                  {/* the button label */}
                </Button>
                <Button className="flex-1" variant="outline" onClick={() => setStep(0)}>
                  {/* button that moves us back to step 0 */}
                  Back
                  {/* the button label */}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        {step === 2 && ( // only show this block while we are on step 2
          <Card>
            {/* one white card */}
            <CardHeader>
              <CardTitle>Which opening sounds calmer?</CardTitle>
              {/* the card heading */}
            </CardHeader>
            <CardContent>
              {/* one line above the options, exact wording */}
              <p className="text-muted-foreground">Same words, different pace. Which would you rather hear?</p>
              {/* says A/B have identical words; only pauses differ */}
              <div className="mt-3 space-y-2">
                {/* the two options stacked */}
                <button
                  type="button" // plain button, no form submit
                  onClick={() => setChoice('A')} // remember option A
                  aria-pressed={choice === 'A'} // announces whether A is picked
                  className={cn(
                    'w-full rounded-lg border p-3 text-left text-sm leading-6 transition-colors', // small card, left aligned
                    choice === 'A' ? 'border-primary bg-primary/10' : 'border-input bg-background' // highlight the picked one
                  )}
                >
                  {/* option A card; same words as B, one long run, NO pauses */}
                  Hello everyone today I want to talk about our project and how it helps students practise speaking and get instant feedback
                  {/* option A text; only difference from B is no " ... " pauses */}
                </button>
                <button
                  type="button" // plain button, no form submit
                  onClick={() => setChoice('B')} // remember option B
                  aria-pressed={choice === 'B'} // announces whether B is picked
                  className={cn(
                    'w-full rounded-lg border p-3 text-left text-sm leading-6 transition-colors', // small card, left aligned
                    choice === 'B' ? 'border-primary bg-primary/10' : 'border-input bg-background' // highlight the picked one
                  )}
                >
                  {/* option B card; EXACT same words as A; only short " ... " pauses between thoughts added */}
                  Hello everyone ... today I want to talk about our project ... and how it helps students practise speaking ... and get instant feedback
                  {/* option B text; identical words to A; only pauses differ */}
                </button>
              </div>
              {choice !== null && ( // feedback only after a choice is made
                <p className={choice === 'B' ? 'mt-3 text-sm text-green-600' : 'mt-3 text-sm text-amber-600'}>
                  {/* green for B, amber for A */}
                  {choice === 'B'
                    ? 'Great choice! B is easier to follow because the pauses give listeners time to take in each thought.' // one friendly sentence: why B is right
                    : 'Close! Kindly try B — the same words with pauses are easier to follow because listeners get time to take in each thought.'} {/* kind nudge toward B + why */}
                </p>
              )}
              <div className="mt-6 flex gap-2">
                {/* row holding Next and Back */}
                <Button className="flex-1" disabled={choice === null} onClick={() => setStep(3)}>
                  {/* next step; disabled until a choice is made */}
                  Next
                  {/* the button label */}
                </Button>
                <Button className="flex-1" variant="outline" onClick={() => setStep(1)}>
                  {/* button that moves us back to step 1 */}
                  Back
                  {/* the button label */}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        {step === 3 && ( // only show this block while we are on step 3
          <Card>
            {/* one white card */}
            <CardHeader>
              <CardTitle>Lesson complete!</CardTitle>
              {/* the card heading */}
            </CardHeader>
            <CardContent>
              <div className="text-center text-4xl" aria-label={`${stars} of 3 stars`}>
                {/* stars row: filled for earned, empty otherwise */}
                {[1, 2, 3].map((n) => (
                  <span key={n}>{n <= stars ? '★' : '☆'}</span> // one star per slot
                ))}
              </div>
              <div className="mt-2 text-center text-3xl font-bold">+{xp} XP</div>
              {/* total XP earned */}
              <div className="mt-6 space-y-2">
                {/* the three action buttons stacked */}
                <Button asChild className="w-full">
                  {/* styled as a button, renders a router link */}
                  <Link to="/record">Try it now</Link>
                  {/* goes to the recording page */}
                </Button>
                <Button asChild variant="outline" className="w-full">
                  {/* secondary styled link */}
                  <Link to="/learn">Back to lessons</Link>
                  {/* goes to the lessons list */}
                </Button>
                <Button
                  variant="ghost" // quiet look for replay
                  className="w-full" // full width
                  onClick={() => { setStep(0); setWpm(150); setTappedGaps([]); setChoice(null); }} // restart the whole lesson
                >
                  {/* resets step, slider, taps and choice */}
                  Replay
                  {/* the button label */}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  ); // end of what we draw
}; // end of the page function

export default PaceLesson; // lets App.tsx import this page
