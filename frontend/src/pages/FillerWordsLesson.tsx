// Lesson 1: Cutting filler words. Step -1 is the new before/after hook; Step 0 is the slider; Step 1 is the "spot the fillers" game.
import { useEffect, useState } from 'react'; // useState remembers values; useEffect runs code after render, like LaunchedEffect
import { Link } from 'react-router-dom'; // Link changes pages inside the app without a full reload
import { AppLayout } from '@/components/AppLayout'; // the frame: top bar + sidebar
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'; // ready-made card pieces
import { Button } from '@/components/ui/button'; // ready-made button
import { Badge } from '@/components/ui/badge'; // ready-made shadcn badge for the XP chip
import { cn } from '@/lib/utils'; // cn joins class names and lets us swap colours per token

// The sentence broken into words; filler = true marks a real filler word
const tokens: { text: string; filler: boolean }[] = [ // the list of words for the game
  { text: 'So,', filler: false }, // not a filler
  { text: 'um,', filler: true }, // filler
  { text: 'I', filler: false }, // not a filler
  { text: 'think', filler: false }, // not a filler
  { text: 'our', filler: false }, // not a filler
  { text: 'plan', filler: false }, // not a filler
  { text: 'looks', filler: false }, // not a filler (the trap word)
  { text: 'like', filler: false }, // NOT a filler: "looks like"
  { text: 'a', filler: false }, // not a filler
  { text: 'good', filler: false }, // not a filler
  { text: 'one,', filler: false }, // not a filler
  { text: 'you know,', filler: true }, // filler
  { text: 'and', filler: false }, // not a filler
  { text: "it's", filler: false }, // not a filler
  { text: 'like,', filler: true }, // IS a filler here (no word before it that it describes)
  { text: 'really', filler: false }, // not a filler
  { text: 'useful', filler: false }, // not a filler
  { text: 'uh,', filler: true }, // filler
  { text: 'today.', filler: false }, // not a filler
]; // end of the token list

// Sentence A of the hook; filler=true words are highlighted in red
const hookSentenceA: { text: string; filler: boolean }[] = [ // one entry per word, punctuation kept on the word
  { text: 'So,', filler: false }, // plain word, not highlighted
  { text: 'um,', filler: true }, // filler word: shown in red
  { text: 'I', filler: false }, // plain word, not highlighted
  { text: 'think,', filler: false }, // plain word, not highlighted
  { text: 'like,', filler: true }, // filler word: shown in red
  { text: 'we', filler: false }, // plain word, not highlighted
  { text: 'should,', filler: false }, // plain word, not highlighted
  { text: 'uh,', filler: true }, // filler word: shown in red
  { text: 'start', filler: false }, // plain word, not highlighted
  { text: 'now.', filler: false }, // plain word, not highlighted
]; // end of hookSentenceA

// The 4 progress phases shown as dots under the header, in order
const progressLabels = ['Hook', 'Spot them', 'Speak', 'Reward']; // one dot + label per phase

// The app's fluency formula, written as a small function
const fluencyScore = (fillersPerMinute: number) => // takes fillers per minute, returns a score
  Math.round(100 * Math.exp(-0.15 * Math.max(0, fillersPerMinute - 1))); // 100 * e^(-0.15 * max(0, x - 1)), rounded

const FillerWordsLesson = () => { // the page: a function that returns UI
  const [fillers, setFillers] = useState(4); // fillers = current slider value, setFillers changes it (starts at 4 so the user is invited to move it; range stays 0-12)
  const [step, setStep] = useState(-1); // step = which part of the lesson we show, setStep changes it (starts at -1 = the new hook screen; existing screens keep steps 0..3)
  const [selected, setSelected] = useState<number[]>([]); // selected = indexes of words the learner tapped (starts empty)
  const [checked, setChecked] = useState(false); // checked = true once the learner pressed Check (starts false)
  const score = fluencyScore(fillers); // recalculated every time the slider moves
  const foundCount = tokens.filter((t, i) => t.filler && selected.includes(i)).length; // how many real fillers were tapped
  const fillerTotal = tokens.filter((t) => t.filler).length; // how many real fillers exist in total
  const fellForTrap = selected.includes(6) || selected.includes(7); // true if "looks" or the first "like" was tapped
  const wrongCount = tokens.filter((t, i) => !t.filler && selected.includes(i)).length; // how many tapped words are NOT fillers
  const [answer, setAnswer] = useState<'A' | 'B' | null>(null); // answer = which option was picked on step 3 (starts none)
  const [hookAnswer, setHookAnswer] = useState<'A' | 'B' | null>(null); // hookAnswer = which sentence card was tapped on the hook screen (starts none)
  // which of the 4 progress dots matches the current screen: hook=0; slider + spot game=1; pause trick=2; reward=3
  const activeDot = // computed every render from step
    step === -1 ? 0 : // hook screen -> "Hook"
    step === 0 ? 1 : // slider screen -> "Spot them"
    step === 1 ? 1 : // tap-the-fillers screen -> "Spot them"
    step === 2 ? 2 : // pause-trick screen -> "Speak"
    3; // lesson complete -> "Reward"
  const stars = foundCount === fillerTotal && wrongCount === 0 ? 3 : foundCount >= 3 ? 2 : 1; // 3 perfect, 2 for three or more found, else 1
  const xp = 10 + 5 * stars; // base 10 XP plus 5 per star

  useEffect(() => { // runs after render whenever step changes
    if (step !== 3) return; // only save when the lesson is finished
    try { // storage can throw (private mode, quota), so guard it
      localStorage.setItem('learn:cutting-filler-words', JSON.stringify({ done: true, stars, xp })); // save the result
    } catch { // ignore storage errors so the page never crashes
      // nothing to do: the lesson still works without saved progress
    } // end of try/catch
  }, [step, stars, xp]); // re-run if the step or the result changes

  const toggleToken = (index: number) => { // called when a word button is clicked
    setSelected((prev) => (prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index])); // remove it if already picked, otherwise add it
  }; // end of toggleToken

  const tokenClasses = (index: number) => { // picks the colour classes for a word
    const isSelected = selected.includes(index); // did the learner tap this word?
    const isFiller = tokens[index].filler; // is this word a real filler?
    if (!checked) return isSelected ? 'border-primary bg-primary/10' : 'border-input bg-background'; // before checking: just a highlight for picked words
    if (isSelected && isFiller) return 'border-green-600 bg-green-100 text-green-900'; // correct pick: green
    if (isSelected && !isFiller) return 'border-red-600 bg-red-100 text-red-900'; // wrong pick: red
    if (isFiller) return 'border-amber-500 border-dashed bg-amber-100 text-amber-900'; // missed filler: amber with a dashed border
    return 'border-input bg-background'; // untouched non-filler: plain
  }; // end of tokenClasses

  return ( // what to draw
    <AppLayout>
      {/* AppLayout puts everything below into the main area (this is {children}) */}
      <div className="mx-auto max-w-xl space-y-3">
        {/* centred column, not too wide; spacing between the header and the card below */}
        <div className="rounded-lg border bg-card p-4 shadow-sm">
          {/* small always-on header at the top of the lesson card; styled like shadcn Card */}
          <p className="text-sm font-semibold tracking-tight">Lesson 1 · Cutting Filler Words</p>
          {/* header title, exact wording */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2" aria-label="Lesson progress">
            {/* row of 4 progress dots; wraps on small screens to stay mobile friendly */}
            {progressLabels.map((label, index) => ( // one dot + label per phase
              <div key={label} className="flex items-center gap-1.5">
                {/* keeps each dot with its label */}
                <span
                  aria-hidden="true" // the label text already names the phase, so hide the dot from screen readers
                  className={cn( // combine the classes with cn
                    'h-2.5 w-2.5 rounded-full', // small circle
                    index === activeDot ? 'bg-primary' : 'bg-muted-foreground/30', // current step highlighted; others dimmed
                  )} // end of class list
                /> {/* end of the dot */}
                <span className={cn('text-xs', index === activeDot ? 'font-medium text-foreground' : 'text-muted-foreground')}>
                  {/* phase label; current step is emphasised */}
                  {label} {/* phase name */}
                </span> {/* end of the label */}
                {/* end of dot + label pair */}
              </div>
            ))} {/* end of dots row */}
          </div> {/* end of dots container */}
        </div> {/* end of always-on header */}
        {step === -1 && ( // only show this block on the new first (hook) screen
          <Card>
            {/* one white card, same shadcn styling as the other steps */}
            <CardContent className="space-y-4 pt-6">
              {/* stacked content with spacing; pt-6 restores top padding since there is no CardHeader */}
              <p className="text-muted-foreground">Filler words are things like um, uh, like, you know.</p>
              {/* the one-line intro, exact wording */}
              <p className="font-medium">Which one sounds more confident?</p>
              {/* the question the two sentence cards answer */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* two sentence cards side by side on wider screens; stacked on mobile */}
                <Button
                  type="button" // plain button, no form submit
                  variant={hookAnswer === 'A' ? 'secondary' : 'outline'} // highlight card A if it was picked
                  className="h-auto w-full justify-start whitespace-normal rounded-lg p-4 text-left" // card look: full width, wrapping text, roomy padding
                  onClick={() => setHookAnswer('A')} // tapping card A remembers the pick and reveals the result
                >
                  {/* card A: filler words highlighted in red */}
                  <span className="flex flex-wrap gap-x-1 gap-y-1">
                    {/* words wrap like normal text, with small gaps */}
                    {hookSentenceA.map((word, index) => ( // one span per word
                      <span key={index} className={word.filler ? 'font-medium text-red-600' : undefined}>
                        {/* filler words are shown in red; plain words keep the default colour */}
                        {word.text} {/* the word itself */}
                        {/* end of word span */}
                      </span>
                    ))} {/* end of word list */}
                  </span> {/* end of words wrapper */}
                </Button> {/* end of card A button */}
                <Button
                  type="button" // plain button, no form submit
                  variant={hookAnswer === 'B' ? 'secondary' : 'outline'} // highlight card B if it was picked
                  className="h-auto w-full justify-start whitespace-normal rounded-lg p-4 text-left" // card look: full width, wrapping text, roomy padding
                  onClick={() => setHookAnswer('B')} // tapping card B remembers the pick and reveals the result
                >
                  {/* card B: the clean version */}
                  I think we should start now. {/* sentence B, exact wording */}
                </Button> {/* end of card B button */}
              </div> {/* end of two-card grid */}
              {hookAnswer !== null && ( // feedback only appears after a card is tapped
                <p className={cn('text-sm', hookAnswer === 'B' ? 'text-green-600' : 'text-amber-600')}>
                  {/* green when B was picked; amber when A was picked */}
                  {hookAnswer === 'B'
                    ? 'Right! Same message, but fillers make you sound unsure.' // praise for the clean version
                    : 'Close! B sounds more confident — same message, without the fillers.'} {/* nudge toward B */}
                {/* end of result message */}
                </p>
              )} {/* end of result block */}
              {hookAnswer !== null && ( // the Next button appears once a card is tapped
                <Button className="w-full" onClick={() => setStep(0)}>
                  {/* move on to the existing slider step; nothing else about the flow changes */}
                  Next {/* button label */}
                {/* end of Next button */}
                </Button>
              )} {/* end of Next block */}
            </CardContent> {/* end of hook card content */}
          {/* end of hook card */}
          </Card>
        )} {/* end of hook screen */}
        {step === 0 && ( // only show this block while we are on step 0
          <Card>
            {/* one white card */}
            <CardHeader>
              <CardTitle>Fillers cost you points</CardTitle>
              {/* the card heading */}
              <p className="text-sm text-muted-foreground">
                {/* one-line explanation under the title */}
                Guess how many filler words (um, uh, like) you say in one minute of speaking. Watch what happens to your clarity score.
                {/* the explanation text, exact wording */}
              </p>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Drag the slider: how many fillers per minute do you say?</p>
              {/* the instruction line */}
              <div className="my-6 text-center">
                {/* centred block holding the label + big number; vertical spacing kept from before */}
                <p className="text-sm text-muted-foreground">Clarity score</p>
                {/* small label so the big number is not a random number, exact wording */}
                <div className={cn( // combine layout classes with the score-based colour
                  'text-6xl font-bold', // big bold number, unchanged
                  score >= 70 ? 'text-green-600' : // 70 or more: green
                  score >= 40 ? 'text-amber-600' : // 40 to 69: amber
                  'text-red-600', // below 40: red
                )}>
                  {/* the big score number, coloured by score; formula unchanged */}
                  {score} {/* the computed clarity score */}
                </div>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                {/* the grey bar behind */}
                <div
                  className={cn( // combine layout classes with the score-based colour
                    'h-full transition-all duration-300', // full height + smooth transition on the bar width
                    score >= 70 ? 'bg-green-500' : // 70 or more: green bar
                    score >= 40 ? 'bg-amber-500' : // 40 to 69: amber bar
                    'bg-red-500', // below 40: red bar
                  )}
                  style={{ width: `${score}%` }} // the bar's width is the score in percent
                /> {/* end of the coloured bar */}
              </div>
              <input
                type="range" // a slider
                min={0} // lowest value
                max={12} // highest value
                value={fillers} // the slider shows our remembered value
                onChange={(e) => setFillers(Number(e.target.value))} // when dragged, remember the new value as a number
                className="mt-6 w-full" // spacing on top, full width
              />
              <p className="mt-2 text-center"><b>{fillers}</b> fillers per minute</p>
              {/* shows the current slider number */}
              <p className="mt-1 text-center text-sm text-muted-foreground">
                {/* short friendly message that changes with the slider value; rough guide, not scientific fact */}
                {fillers <= 2
                  ? 'Smooth! Confident speakers stay around here.' // 0 to 2 fillers per minute
                  : fillers <= 5
                    ? 'Listeners start to notice the fillers.' // 3 to 5 fillers per minute
                    : fillers <= 9
                      ? 'Fillers are taking over your message.' // 6 to 9 fillers per minute
                      : "This is hard to follow. Let's fix it!"} {/* 10 or more fillers per minute */}
              </p> {/* end of value-based message */}
              <Button className="mt-6 w-full" onClick={() => setStep(1)}>
                {/* button that moves us to step 1 */}
                Next: spot them
                {/* the button label */}
              </Button>
            </CardContent>
          </Card>
        )}
        {step === 1 && ( // only show this block while we are on step 1
          <Card>
            {/* one white card */}
            <CardHeader>
              <CardTitle>Tap every filler word</CardTitle>
              {/* the card heading */}
              {/* clear instruction under the title, exact wording */}
              <p className="text-sm text-muted-foreground">Tap every filler word (um, uh, like...) in this speech. Careful: not every 'like' is a filler!</p>
              {/* tells the player what to do and warns that 'like' can be real wording, not always a filler */}
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {/* the words wrap onto new lines like text */}
                {tokens.map((token, index) => ( // one button per word
                  <Button
                    key={index} // React needs a stable key
                    type="button" // plain button, no form submit
                    variant="outline" // base look: bordered
                    size="sm" // small size
                    disabled={checked} // locked after checking
                    onClick={() => toggleToken(index)} // tap toggles this word
                    className={cn('rounded-full', tokenClasses(index))} // pill shape plus the per-state colours
                  >
                    {/* the label */}
                    {token.text}
                    {/* the word itself */}
                  </Button>
                ))}
              </div>
              {/* live counter: how many words tapped; does NOT reveal total fillers before Check */}
              <p className="mt-3 text-sm font-medium" aria-live="polite" aria-atomic="true">
                {/* "You tapped N words"; singular for one, plural otherwise; total stays hidden */}
                You tapped {selected.length} word{selected.length === 1 ? '' : 's'} {/* live count of tapped words */}
              </p>
              {checked && ( // legend shown only after checking, when colours are active
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                  {/* small legend under the sentence explaining the three colours; wraps on mobile */}
                  <span className="inline-flex items-center gap-1.5">
                    {/* green legend entry */}
                    <span aria-hidden="true" className={cn('h-3 w-3 rounded-full border', 'border-green-600 bg-green-100')} /> {/* green swatch matching correctly tapped fillers */}
                    Green: real filler you tapped {/* label for green */}
                  </span> {/* end green entry */}
                  <span className="inline-flex items-center gap-1.5">
                    {/* amber outline legend entry */}
                    <span aria-hidden="true" className={cn('h-3 w-3 rounded-full border-dashed', 'border-amber-500 bg-amber-100')} /> {/* amber swatch matching missed fillers */}
                    Amber outline: real filler you missed {/* label for amber */}
                  </span> {/* end amber entry */}
                  <span className="inline-flex items-center gap-1.5">
                    {/* red legend entry */}
                    <span aria-hidden="true" className={cn('h-3 w-3 rounded-full border', 'border-red-600 bg-red-100')} /> {/* red swatch matching wrong taps */}
                    Red: not a filler, tapped by mistake {/* label for red */}
                  </span> {/* end red entry */}
                </div>
              )}
              <div className="mt-6 flex gap-2">
                {/* row holding Check and Back */}
                <Button className="flex-1" onClick={() => setChecked(true)} disabled={checked}>
                  {/* check the answers, then lock */}
                  Check
                  {/* the button label */}
                </Button>
                <Button
                  className="flex-1" // shares the row
                  variant="outline" // secondary look
                  onClick={() => { setStep(0); setSelected([]); setChecked(false); }} // go back and reset the game
                >
                  {/* button that moves us back to step 0 */}
                  Back
                  {/* the button label */}
                </Button>
              </div>
              {checked && ( // results only appear after checking
                <div className="mt-4 space-y-2 text-sm">
                  {/* results block: short message, optional tip, optional trap note, try-again */}
                  {foundCount === fillerTotal && wrongCount === 0 ? ( // perfect round: every filler found and no wrong taps
                    <p className="font-medium text-green-600">Perfect ear! You caught every filler. {/* perfect message, exact wording */}</p>
                  ) : (
                    <div className="space-y-1">
                      {/* imperfect round: score line plus one friendly tip */}
                      <p className="font-medium">You found {foundCount} of {fillerTotal} fillers.</p> {/* score; uses existing foundCount + fillerTotal */}
                      <p className="text-muted-foreground">
                        {/* one friendly tip, plain English */}
                        Friendly tip: real fillers add nothing, so listen for um, uh, like, and you know. {/* single friendly tip */}
                      </p>
                    </div>
                  )}
                  {fellForTrap && ( // only when the trap word 'like' in 'looks like' was tapped; uses existing fellForTrap
                    <p className="text-amber-600">
                      {/* explain why the trap word is not a filler, exact wording */}
                      In 'looks like', the word 'like' is part of the sentence meaning, so it's not a filler. A filler adds nothing. {/* trap explanation */}
                    </p>
                  )}
                  <Button
                    type="button" // plain button, no form submit
                    variant="outline" // secondary look, like Back
                    className="w-full" // full width on mobile
                    onClick={() => { setSelected([]); setChecked(false); }} // clear picks + results; does NOT change step
                  >
                    {/* retry label */}
                    Try again {/* button label, exact wording */}
                  </Button>
                </div>
              )}
              {checked && ( // the next-step button only appears after checking
                <Button className="mt-4 w-full" onClick={() => setStep(2)}>
                  {/* button that moves us to step 2 (step 3 of the lesson) */}
                  Next: learn the trick
                  {/* the button label */}
                </Button>
              )}
            </CardContent>
          </Card>
        )}
        {step === 2 && ( // only show this block while we are on step 2
          <Card>
            {/* one white card */}
            <CardHeader>
              <CardTitle>The pause trick</CardTitle>
              {/* the card heading */}
              <p className="text-sm text-muted-foreground">
                {/* the explanation */}
                Instead of saying um, stay silent for one second. Silence feels longer to you than it does to your listener.
                {/* the explanation text */}
              </p>
            </CardHeader>
            <CardContent>
              {/* "The trick" box at the top: teaches the pause technique before testing */}
              <div className="rounded-lg border bg-muted/30 p-4">
                {/* small heading for the trick box */}
                <p className="text-sm font-semibold tracking-tight">The trick</p> {/* box title, exact wording */}
                {/* three simple lines in plain English */}
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
                  {/* first step */}
                  <li>Feel a filler coming? Stop.</li> {/* step 1, exact wording */}
                  {/* second step */}
                  <li>Close your mouth and take a silent breath.</li> {/* step 2, exact wording */}
                  {/* third step */}
                  <li>Then say the next word.</li> {/* step 3, exact wording */}
                </ol>
                {/* one line under it explaining why pausing works */}
                <p className="mt-2 text-sm text-muted-foreground">A pause feels long to you, but sounds confident to listeners.</p> {/* reassurance line, exact wording */}
              </div>
              {/* small before/after example showing fillers removed and replaced with pauses */}
              <div className="mt-3 space-y-2 rounded-lg border p-4">
                {/* heading for the example */}
                <p className="text-sm font-semibold tracking-tight">Before / after</p> {/* example title */}
                {/* BEFORE: exact sentence; filler words um, like, uh shown in red */}
                <p className="text-sm">
                  {/* label for the before line */}
                  <span className="mb-1 block font-medium">Before</span> {/* label, exact wording */}
                  {/* exact before sentence; only filler words are coloured red */}
                  So, <span className="font-medium text-red-600">um</span>, our app, <span className="font-medium text-red-600">like</span>, helps you, <span className="font-medium text-red-600">uh</span>, practise speaking. {/* before sentence */}
                </p>
                {/* AFTER: exact sentence; pause marks shown as soft grey "pause" badges */}
                <p className="text-sm">
                  {/* label for the after line */}
                  <span className="mb-1 block font-medium">After</span> {/* label, exact wording */}
                  {/* exact after sentence; "(pause)" marks become soft grey badges reading "pause" */}
                  So... <span className="mx-1 inline-block rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">pause</span> our app helps you <span className="mx-1 inline-block rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">pause</span> practise speaking. {/* after sentence */}
                </p>
              </div>
              {/* the question now sits BELOW the trick box + example so the user learns first, then is tested */}
              <p className="mt-4 font-medium">Which sounds more confident?</p>
              {/* the mini-question */}
              <div className="mt-3 space-y-2">
                {/* the two options stacked */}
                <Button
                  className="w-full justify-start whitespace-normal text-left" // full width, left aligned so long text wraps
                  variant={answer === 'A' ? 'secondary' : 'outline'} // highlight the picked option
                  onClick={() => setAnswer('A')} // remember option A
                >
                  {/* option A */}
                  So... um... I think we should... like... start.
                  {/* option A text */}
                </Button>
                <Button
                  className="w-full justify-start whitespace-normal text-left" // full width, left aligned so long text wraps
                  variant={answer === 'B' ? 'secondary' : 'outline'} // highlight the picked option
                  onClick={() => setAnswer('B')} // remember option B
                >
                  {/* option B */}
                  So... [pause] I think we should [pause] start.
                  {/* option B text */}
                </Button>
              </div>
              {answer !== null && ( // feedback only after an option is picked
                <p className={answer === 'B' ? 'mt-3 text-green-600' : 'mt-3 text-amber-600'}>
                  {/* green when B, amber when A */}
                  {answer === 'B'
                    ? 'Right! B replaces spoken fillers with silent pauses, which sounds confident.' // praise + why B is right
                    : 'Not quite — B replaces spoken fillers with silent pauses, which sounds confident.'} {/* nudge + why B is right */}
                </p>
              )}
              <div className="mt-6 flex gap-2">
                {/* row holding Next and Back */}
                <Button className="flex-1" disabled={answer === null} onClick={() => { setStep(3); setAnswer(null); }}>
                  {/* finish step 3; disabled until an option is picked, and resets the question */}
                  Next: finish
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
              {/* CSS-only gentle scale-in celebration; no new libraries; scoped keyframes defined inline */}
              <style>{`
                /* keyframes: start small + invisible, end at natural size + visible */
                @keyframes starPop {
                  from { transform: scale(0.4); opacity: 0; } /* start shrunk + transparent */
                  to { transform: scale(1); opacity: 1; } /* end normal + opaque */
                }
                /* plays the scale-in once when the reward screen appears */
                .star-pop { animation: starPop 0.45s ease-out both; }
              `}</style>
              {/* stars row: big + clear; filled for earned, empty otherwise; gentle scale-in animation */}
              <div className="star-pop text-center text-5xl" aria-label={`${stars} of 3 stars`}>
                {/* one slot per star; filled when earned */}
                {[1, 2, 3].map((n) => (
                  <span key={n} className="inline-block">{n <= stars ? '★' : '☆'}</span> // one star per slot; key stable; inline-block lets it scale
                ))}
              </div>
              {/* one-line reason under the stars; reads existing `stars`, does not change its calculation */}
              <p className="mt-2 text-center text-sm text-muted-foreground">
                {/* pick the reason by star count */}
                {stars === 3
                  ? 'Perfect! You caught every filler.' // 3 stars reason
                  : stars === 2
                    ? 'Great ear! Try again for 3 stars.' // 2 stars reason
                    : 'Good start. Replay to improve.'} {/* 1 star reason */}
              </p>
              {/* XP earned shown as a badge; uses existing `xp`, unchanged */}
              <div className="mt-3 flex justify-center">
                {/* centre the badge */}
                <Badge variant="secondary" className="text-base">+{xp} XP</Badge> {/* total XP earned, "+N XP" */}
              </div>
              {/* "What you learned" recap box */}
              <div className="mt-6 rounded-lg border p-4">
                {/* heading for the recap box */}
                <p className="text-sm font-semibold tracking-tight">What you learned</p> {/* box title */}
                {/* three short bullets */}
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {/* bullet 1 */}
                  <li>Fillers are words like um/uh/like.</li> {/* fillers */}
                  {/* bullet 2 */}
                  <li>Not every "like" is a filler.</li> {/* like can be real wording */}
                  {/* bullet 3 */}
                  <li>A silent pause sounds more confident.</li> {/* the pause trick */}
                </ul>
              </div>
              <div className="mt-6 space-y-2">
                {/* action buttons stacked; mobile friendly */}
                {/* small line above the main button */}
                <p className="text-center text-sm text-muted-foreground">Use it for real: record a 30 second talk and watch your fillers.</p> {/* encourage real practice */}
                {/* main PRIMARY button; asChild renders the single <Link> child as the button; nothing else inside <Button> */}
                <Button asChild variant="default" className="w-full">
                  <Link to="/record">Try it now {/* goes to the recording page; only rendered child inside <Button asChild> */}</Link>
                </Button>
                {/* secondary styled link; asChild renders the single <Link> child as the button; nothing else inside <Button> */}
                <Button asChild variant="outline" className="w-full">
                  <Link to="/learn">Back to lessons {/* goes to the lessons list; only rendered child inside <Button asChild> */}</Link>
                </Button>
                <Button
                  variant="ghost" // secondary quiet look for replay
                  className="w-full" // full width
                  onClick={() => { setStep(0); setSelected([]); setChecked(false); setAnswer(null); }} // restart the whole lesson; unchanged reset
                >
                  {/* resets every step back to the start */}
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

export default FillerWordsLesson; // lets App.tsx import this page
