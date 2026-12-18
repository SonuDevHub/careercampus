# CareerCompass

AI career path recommender with a skill gap tracker and a month-wise learning roadmap.
MCA Mini Project (BMC353), JMS Institute of Technology, Ghaziabad.

## What it does

1. **Landing page**: what the product does, a live sample result, the four steps, a dashboard preview, the six careers and FAQs.
2. **Login**: email and password, Google sign-in, password reset by email, log out.
3. **Skill and interest test**: 15 skills rated 0 to 5 (the meaning of each level is shown) and 10 interest questions.
4. **Career recommendation**: top three careers with final match, skill match, interest match and a reason. Any career can be chosen as the target.
5. **Skill gap tracker**: current level, required level and difference for every skill, largest gap first. Met skills are marked complete.
6. **Roadmap**: the student picks hours per day. Topics for each month, basics first, with one practice project. The Groq API arranges the plan; if it does not reply, a prepared roadmap with the same topics is shown.
7. **Progress tracking**: tick topics, raise skill levels, and the match and gaps are calculated again. Each new score is saved to the history.
8. **Dashboard**: Overview, Careers, Skill gap, Roadmap and Profile, with radar, bar, doughnut and line charts. Works on mobile and desktop.

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 19 with Vite |
| Styling | Tailwind CSS 4 |
| Login | Firebase Authentication |
| Database | Cloud Firestore |
| AI | Groq API (Llama 3.3 70B by default) |
| Server code | Vercel Function (`api/roadmap.js`) |
| Charts | Chart.js with react-chartjs-2 |
| Hosting | Vercel |

## Run it on your computer

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173.

Without any keys the app runs in **demo mode**: accounts and answers are saved in the browser only, Google sign-in and password reset are turned off, and the roadmap uses the prepared plan. This is enough to show every screen.

## Add your keys

Copy `.env.example` to `.env` and fill it in.

### Firebase

1. Go to https://console.firebase.google.com and create a project.
2. **Build > Authentication > Get started**. Turn on **Email/Password** and **Google**.
3. **Build > Firestore Database > Create database**. Then open the **Rules** tab, paste the contents of `firestore.rules` and publish.
4. **Project settings > General > Your apps > Web app (</>)**. Register the app and copy the six config values into the `VITE_FIREBASE_...` lines of `.env`.
5. After deploying, add your Vercel domain under **Authentication > Settings > Authorized domains**, or Google sign-in will be refused there.

### Groq

1. Go to https://console.groq.com, sign in and create an API key.
2. Put it in `GROQ_API_KEY` in `.env`. Do not add `VITE_` to it: that would send the key to the browser.
3. If Groq retires the model, set `GROQ_MODEL` to a current model from https://console.groq.com/docs/models.

Restart `npm run dev` after changing `.env`.

## Deploy on Vercel

1. Push the project to a GitHub repository (`.env` is ignored by Git, keep it that way).
2. On https://vercel.com, **Add New > Project** and import the repository. Vercel detects Vite.
3. In **Settings > Environment Variables**, add every line from your `.env`.
4. Deploy. `api/roadmap.js` becomes the `/api/roadmap` function and `vercel.json` sends all other paths to the React app.

## How the match is calculated

For each requirement, the points the student already has are counted, up to the required level:

```
skill match    = sum(min(student level, required level)) / sum(required level) x 100
interest match = same formula for interests
final match    = (skill match + interest match) / 2
gap            = required level - current level (only when above 0)
```

Example: HTML 4, JavaScript 3, React 1, design 3, logic 4 against Frontend Developer gives 8/12 = 66.67% for skills, 6/7 = 85.71% for interests and 76% final. Raising React to 3 gives 85%.

## Folder structure

```
api/roadmap.js             Groq call, keeps the key on the server and checks the reply
src/data/careers.json      the six careers and their required levels
src/data/skills.js         skills in learning order, topics, levels, questions, projects
src/lib/match.js           match, ranking, gaps and reasons
src/lib/roadmap.js         gap topics, prepared roadmap, request to /api/roadmap
src/lib/firebase.js        Firebase setup (demo mode when keys are missing)
src/lib/store.js           saving and loading from Firestore or the browser
src/context/               logged-in user and student data
src/components/            logo, header, footer, charts
src/pages/                 Landing, Auth, Test and the dashboard pages
firestore.rules            each student can read and write only their own data
```
