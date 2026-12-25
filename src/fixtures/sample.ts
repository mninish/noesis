// FICTIONAL SAMPLE DATA. Not MSBTE curriculum. Not a real subject, code, unit or outcome.
import type { AcademicTask, Exercise, Flashcard, LearningItem, Outcome, Topic, Unit } from '../domain/types'

export const SAMPLE_LABEL = 'SAMPLE DATA - FICTIONAL - NOT OFFICIAL MSBTE CURRICULUM'

export const SUBJECT = {
  id: 'sample-s101',
  code: 'SAMPLE-S101', // invented placeholder, not a real course code
  title: 'Interactive Web Scripting',
  note: 'Fictional course used only to demonstrate the interface.',
  contactHours: null as number | null, // deliberately missing to demonstrate "not provided"
}

export const UNITS: Unit[] = [
  { id: 'u1', title: 'Pages that respond', hours: 12 },
  { id: 'u2', title: 'Talking to a server', hours: null },
  { id: 'u3', title: 'Keeping state tidy', hours: 10 },
]

export const TOPICS: Topic[] = [
  { id: 't1', unitId: 'u1', title: 'Variables and functions', summary: 'Naming values and wrapping steps you want to repeat.',
    body: ['A variable gives a name to a value so the rest of a script can refer to it. Scope decides where that name is visible.',
           'A function packages steps behind a name. Parameters describe what it expects; arguments are what a caller actually passes.'] },
  { id: 't2', unitId: 'u1', title: 'Events and the DOM', summary: 'Reacting when a visitor clicks, types or scrolls.',
    body: ['The page is a tree of elements. Scripts listen for events on those elements and run a handler when one happens.',
           'Events travel up the tree. A handler on a parent can therefore respond to clicks on many children.'] },
  { id: 't3', unitId: 'u1', title: 'Forms and validation', summary: 'Checking input before it goes anywhere.',
    body: ['Browsers can check simple rules such as required fields. Scripts add friendlier messages and cross-field rules.',
           'Checks in the browser help the visitor, but a server must still check everything it receives.'] },
  { id: 't4', unitId: 'u2', title: 'Fetching data', summary: 'Asking a server for data and waiting for the answer.',
    body: ['A request takes time, so the result arrives later. A promise stands in for that future result.',
           'Async code can read as a straight line, but the order in which calls finish still matters.'] },
  { id: 't5', unitId: 'u2', title: 'Handling failure', summary: 'Designing for the request that does not work.',
    body: ['Networks fail, servers fail, people go offline. A good page says what happened and offers a next step.',
           'A retry control and a clear message are usually better than a blank area.'] },
  { id: 't6', unitId: 'u3', title: 'Component state', summary: 'What a piece of the page remembers.',
    body: ['State is data a component owns and may change. Props are data handed down and treated as read-only.',
           'When state changes, the component draws itself again so the screen matches the data.'] },
  { id: 't7', unitId: 'u3', title: 'Shared state', summary: 'When two pieces of the page need the same facts.',
    body: ['Keep state as close as possible to where it is used. When siblings need it, move it up to a common parent.',
           'Shared state is powerful and easy to overuse; prefer the smallest scope that works.'] },
]

export const ITEMS: LearningItem[] = [
  { id: 'i1', topicId: 't1', type: 'fact', title: 'Declare a value with let and const', baselineMinutes: 5 },
  { id: 'i2', topicId: 't1', type: 'concept', title: 'Explain parameter versus argument', baselineMinutes: 20 },
  { id: 'i3', topicId: 't1', type: 'practice', title: 'Write a small reusable function', baselineMinutes: 30 },
  { id: 'i4', topicId: 't2', type: 'fact', title: 'Name three common page events', baselineMinutes: 5 },
  { id: 'i5', topicId: 't2', type: 'concept', title: 'Describe how events bubble', baselineMinutes: 20 },
  { id: 'i6', topicId: 't2', type: 'practice', title: 'Attach one click handler to a list', baselineMinutes: 30 },
  { id: 'i7', topicId: 't3', type: 'fact', title: 'List built-in validation attributes', baselineMinutes: 5 },
  { id: 'i8', topicId: 't3', type: 'concept', title: 'Explain why browser checks are not enough', baselineMinutes: 20 },
  { id: 'i9', topicId: 't3', type: 'practice', title: 'Validate a sign-up form', baselineMinutes: 30 },
  { id: 'i10', topicId: 't4', type: 'fact', title: 'State what a promise represents', baselineMinutes: 5 },
  { id: 'i11', topicId: 't4', type: 'concept', title: 'Trace the order of async calls', baselineMinutes: 20 },
  { id: 'i12', topicId: 't4', type: 'practice', title: 'Fetch and render a list', baselineMinutes: 30 },
  { id: 'i13', topicId: 't5', type: 'concept', title: 'Plan for a failed request', baselineMinutes: 20 },
  { id: 'i14', topicId: 't5', type: 'practice', title: 'Show a retry state', baselineMinutes: 30 },
  { id: 'i15', topicId: 't6', type: 'fact', title: 'Define state and props', baselineMinutes: 5 },
  { id: 'i16', topicId: 't6', type: 'concept', title: 'Explain why a state change redraws', baselineMinutes: 20 },
  { id: 'i17', topicId: 't7', type: 'concept', title: 'Compare local and shared state', baselineMinutes: 20 },
  { id: 'i18', topicId: 't7', type: 'practice', title: 'Lift state up in a small page', baselineMinutes: 30 },
]

export const OUTCOMES: Outcome[] = [
  { id: 'o1', code: 'SO1', text: 'Build a page that reacts to visitor actions.', unitIds: ['u1'] },
  { id: 'o2', code: 'SO2', text: 'Load data and cope with failure gracefully.', unitIds: ['u2'] },
  { id: 'o3', code: 'SO3', text: 'Organise state so a page stays easy to change.', unitIds: ['u3', 'u1'] },
]

export const CARDS: Flashcard[] = [
  { id: 'c1', itemId: 'i1', q: 'Which keyword declares a value that cannot be reassigned?', a: 'const' },
  { id: 'c2', itemId: 'i1', q: 'How does the scope of let differ from var?', a: 'let is block-scoped; var is function-scoped.' },
  { id: 'c3', itemId: 'i4', q: 'Which event fires when a button is pressed and released on one element?', a: 'click' },
  { id: 'c4', itemId: 'i7', q: 'Which attribute marks a form field as mandatory?', a: 'required' },
  { id: 'c5', itemId: 'i10', q: 'What does a promise represent?', a: 'A value that will be available later, or an error if it fails.' },
  { id: 'c6', itemId: 'i15', q: 'Which is read-only inside a component: props or state?', a: 'Props. The component owns and may change its state.' },
]

export const EXERCISES: Exercise[] = [
  { id: 'x1', itemId: 'i3', kind: 'code', prompt: 'Write a function named greet that takes a name and returns a greeting. Then call it twice with different names.',
    starter: '// write your function here\n', hints: ['A function can return a value.', 'Build the greeting by joining text and the parameter.', 'Call it as greet("Asha") and greet("Ravi").'],
    worked: 'function greet(name) {\n  return "Hello, " + name + "!";\n}\ngreet("Asha");\ngreet("Ravi");' },
  { id: 'x2', itemId: 'i9', kind: 'written', prompt: 'A sign-up form has an email and a password. List the rules you would check and where each message should appear.',
    starter: '', hints: ['Think about empty values first.', 'Then format (email) and minimum length (password).', 'Place each message beside its own field.'],
    worked: 'Email: required, must contain "@". Password: required, at least 8 characters. Each message appears next to its own field.' },
  { id: 'x3', itemId: 'i11', kind: 'numeric', prompt: 'A page makes 4 requests one after another. Each takes 250 ms. How long until the last one finishes?',
    starter: '', unit: 'ms', answer: 1000, hints: ['Requests run one after another, not together.', 'Add the four durations.', '4 x 250.'],
    worked: 'Sequential requests add up: 4 x 250 ms = 1000 ms.' },
  { id: 'x4', itemId: 'i6', kind: 'code', prompt: 'A list has many items. Attach a single click handler that reports which item was clicked.',
    starter: '// list.addEventListener(...)\n', hints: ['Listen on the parent, not every child.', 'Events bubble up from the clicked item.', 'Read event.target to find the item.'],
    worked: 'list.addEventListener("click", (event) => {\n  console.log(event.target.textContent);\n});' },
]

// Fictional "today" so deadlines and due counts are stable. Simulated, not the real date.
export const DEMO_TODAY = '2026-12-19'

// Fictional links between learning items (related ideas), shown in the Deep Learning workspace.
export const LINKS: Record<string, string[]> = {
  i2: ['i3', 'i16'], i3: ['i2'], i5: ['i6', 'i4'], i6: ['i5'], i8: ['i9', 'i13'], i9: ['i8', 'i7'],
  i11: ['i12', 'i10'], i12: ['i11', 'i14'], i13: ['i14', 'i8'], i14: ['i13'], i16: ['i17', 'i15'], i17: ['i16', 'i18'], i18: ['i17'],
}

// Fictional resource previews (simulated; no document processing exists in this phase).
export const RESOURCES: Record<string, { slides: string[]; glossary: [string, string][] }> = {
  t1: { slides: ['Why names matter', 'Scope in one picture', 'Functions as steps with a name'], glossary: [['Scope', 'Where a name can be used.'], ['Parameter', 'A name inside a function for an expected value.']] },
  t2: { slides: ['The page as a tree', 'Listening for events', 'How events travel upward'], glossary: [['Handler', 'A function that runs when an event happens.'], ['Bubbling', 'An event moving up to parent elements.']] },
  t3: { slides: ['What can the browser check?', 'Friendly messages', 'Why the server checks again'], glossary: [['Validation', 'Checking input against rules.'], ['Constraint', 'A rule such as required or minimum length.']] },
  t4: { slides: ['Requests take time', 'Promises in pictures', 'Reading async code'], glossary: [['Promise', 'A stand-in for a result that arrives later.'], ['Async', 'Work that finishes later than it starts.']] },
  t5: { slides: ['Everything fails sometimes', 'Saying what happened', 'Retry without frustration'], glossary: [['Retry', 'Trying a failed action again.'], ['Fallback', 'What the page shows when data is missing.']] },
  t6: { slides: ['State versus props', 'Redraw on change', 'Keeping state small'], glossary: [['State', 'Data a component owns and can change.'], ['Props', 'Data passed in and treated as read-only.']] },
  t7: { slides: ['Two siblings, one fact', 'Lifting state up', 'When not to share'], glossary: [['Lifting state', 'Moving state to a common parent.'], ['Scope of state', 'How widely a piece of state is visible.']] },
}

// Fictional academic tasks. Dates are invented.
export const TASKS: AcademicTask[] = [
  { id: 'a1', title: 'Assignment 1 - Event handling write-up', kind: 'Assignment', deadline: '2026-12-28', estimateMinutes: 90, work: 'in_progress', submission: 'not_submitted' },
  { id: 'a2', title: 'Practical journal - Experiments 1 to 4', kind: 'Practical manual', deadline: '2026-12-22', estimateMinutes: 120, work: 'work_completed', submission: 'submitted' },
  { id: 'a3', title: 'Micro-project - Quiz page', kind: 'Micro-project', deadline: '2027-01-12', estimateMinutes: 240, work: 'assigned', submission: 'not_submitted' },
  { id: 'a4', title: 'Presentation - Handling failure', kind: 'Presentation', deadline: '2027-01-05', estimateMinutes: 60, work: 'not_started', submission: 'not_submitted' },
  { id: 'a5', title: 'Capstone milestone - Proposal draft (provisional)', kind: 'Capstone', deadline: null, estimateMinutes: null, work: 'not_started', submission: 'not_submitted' },
]

export const ELECTIVES = ['Machine Learning (candidate, unverified)', 'Digital Forensic and Hacking Techniques (candidate, unverified)']
