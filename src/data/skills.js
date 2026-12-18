// Skills in learning order: a skill earlier in this list is learned before
// the skills that depend on it (HTML before JavaScript before React).
// topics[i] is what a student learns to move from level i to level i + 1.
export const SKILLS = [
  { name: 'HTML', group: 'Web', topics: ['Tags, headings and links', 'Forms and tables', 'CSS box model and Flexbox', 'Responsive layout with Grid and media queries', 'Accessibility and semantic HTML'] },
  { name: 'JavaScript', group: 'Web', topics: ['Variables, conditions and loops', 'Functions, arrays and objects', 'Array methods and DOM events', 'Async code, promises and fetch', 'Modules and debugging'] },
  { name: 'React', group: 'Web', topics: ['JSX and components', 'Props, state and events', 'Lists, forms and effects', 'Routing and shared state', 'API integration and deployment'] },
  { name: 'Node.js', group: 'Web', topics: ['Node basics and npm', 'Express routes and middleware', 'REST API design', 'Authentication with tokens', 'Error handling and deployment'] },
  { name: 'SQL', group: 'Data', topics: ['SELECT, WHERE and ORDER BY', 'Joins between tables', 'GROUP BY and aggregates', 'Subqueries and views', 'Indexes and query speed'] },
  { name: 'Excel', group: 'Data', topics: ['Formulas and cell references', 'Sorting, filters and tables', 'VLOOKUP and XLOOKUP', 'Pivot tables and charts', 'Dashboards and data cleaning'] },
  { name: 'Python', group: 'Data', topics: ['Syntax, lists and loops', 'Functions and files', 'Pandas DataFrames', 'Charts with Matplotlib', 'Cleaning real datasets'] },
  { name: 'Statistics', group: 'Data', topics: ['Mean, median and mode', 'Spread and distributions', 'Probability basics', 'Correlation and regression', 'Hypothesis testing'] },
  { name: 'Figma', group: 'Design', topics: ['Frames, shapes and text', 'Auto layout', 'Components and variants', 'Prototypes and flows', 'Design systems and handoff'] },
  { name: 'User research', group: 'Design', topics: ['Writing user goals', 'Running interviews', 'Usability testing', 'Personas and journey maps', 'Turning findings into design changes'] },
  { name: 'Test cases', group: 'Quality', topics: ['What a test case is', 'Writing clear steps and expected results', 'Boundary values and edge cases', 'Bug reports and severity', 'Test plans and coverage'] },
  { name: 'Automation', group: 'Quality', topics: ['Why tests are automated', 'Selectors and page actions', 'Writing tests with Playwright', 'Test data and assertions', 'Running tests in CI'] },
  { name: 'SEO', group: 'Marketing', topics: ['How search engines rank pages', 'Keyword research', 'On-page SEO', 'Technical SEO and site speed', 'Links and local SEO'] },
  { name: 'Content writing', group: 'Marketing', topics: ['Writing for the web', 'Headlines and structure', 'Blog posts and landing copy', 'Social media posts', 'Content calendar and editing'] },
  { name: 'Analytics', group: 'Marketing', topics: ['Goals and key metrics', 'Google Analytics setup', 'Traffic and audience reports', 'Campaign tracking with UTM links', 'Reporting results'] },
]

export const SKILL_NAMES = SKILLS.map((s) => s.name)
export const skillOrder = (name) => SKILL_NAMES.indexOf(name)
export const topicsFor = (name) => SKILLS.find((s) => s.name === name)?.topics ?? []

export const LEVELS = [
  'Never used it',
  'Knows what it is and has tried it once or twice',
  'Can do simple work with help',
  'Can do simple work alone',
  'Can complete a full project with it',
  'Can solve difficult problems and guide others',
]

export const INTERESTS = ['Design', 'Logic', 'Data', 'People', 'Detail']

export const QUESTIONS = [
  { id: 'q1', interest: 'Design', text: 'I notice when a screen looks messy and want to fix it.' },
  { id: 'q2', interest: 'Logic', text: 'I like solving puzzles one step at a time.' },
  { id: 'q3', interest: 'Data', text: 'I like finding patterns in numbers and tables.' },
  { id: 'q4', interest: 'People', text: 'I enjoy explaining ideas to other people.' },
  { id: 'q5', interest: 'Detail', text: 'I check my work carefully before I call it done.' },
  { id: 'q6', interest: 'Design', text: 'I enjoy choosing colours, fonts and layouts.' },
  { id: 'q7', interest: 'Logic', text: 'I want to find out why something is not working.' },
  { id: 'q8', interest: 'Data', text: 'I would rather prove a point with data than with opinion.' },
  { id: 'q9', interest: 'People', text: 'I like understanding what users or customers want.' },
  { id: 'q10', interest: 'Detail', text: 'I notice small mistakes that other people miss.' },
]

export const AGREE = ['Not me', 'Hardly', 'A little', 'Somewhat', 'Mostly', 'Very much me']

export const PROJECTS = {
  frontend: ['Expense list', 'Notes app', 'Personal portfolio', 'Weather dashboard', 'E-commerce product page'],
  backend: ['URL shortener API', 'Login and signup API', 'Library management API', 'Blog API with comments', 'Chat server'],
  'data-analyst': ['Sales report in Excel', 'College results analysis', 'Movie dataset study', 'Sales dashboard', 'Survey insights report'],
  uiux: ['Redesign a college notice page', 'Food ordering app screens', 'Usability test of a banking app', 'Clickable travel app prototype', 'Small design system'],
  tester: ['Test cases for a login page', 'Bug report for a shopping site', 'Automated login tests', 'Test plan for a notes app', 'Tests running on every push'],
  marketer: ['SEO audit of a local shop site', 'Five blog posts for a brand', 'Social media plan for a month', 'Campaign tracking sheet', 'Monthly marketing report'],
}
