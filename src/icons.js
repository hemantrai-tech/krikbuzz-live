# Krikbuzz Live

An interactive cricket match centre for exploring a simulated T20 chase. The dashboard combines a scoreboard, shot maps, innings analysis, predictions and fan tools in a responsive stadium-inspired interface.

## Demo walkthrough

1. Open **Match centre** to see the India versus Australia chase and the latest deliveries.
2. Select **Play** to advance the simulation every four seconds, or use the next-ball control to step through it.
3. Open **ShotVision** to switch between the wagon wheel and pitch map and filter by batter.
4. Visit **CricketPulse** for runs per over and batting figures.
5. Make an over prediction in **Prediction Arena**, then advance the match to earn points for a correct pick.
6. Explore **CrowdPulse**, **Fan Room**, **Cricket Brain** and **My Passport** for local fan interactions.

## Run locally

Requirements are Node.js 20 or later and npm. The project has no third-party runtime dependencies.

~~~sh
npm install
npm run dev
~~~

Open `http://127.0.0.1:5173`. Set the `PORT` environment variable to use another port.

## Build and preview

~~~sh
npm run build
npm run preview
~~~

The build copies the static site into `dist/`. Preview serves that directory locally.

## Deploy to Vercel

1. Upload the project files to a GitHub repository, keeping `package.json` and `vercel.json` at the repository root.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Select **Other** as the framework preset if Vercel asks. The build command is `npm run build` and the output directory is `dist`.
4. Deploy. No environment variables are required for the demo.

You can also deploy the project with the Vercel CLI from the project directory. The included `vercel.json` specifies the build and output settings.

## Project structure

~~~text
assets/          Brand mark
scripts/         Static build and local development server
src/app.js       Navigation, views and interactions
src/charts.js    Field illustration and charts
src/data.js      Deterministic match simulation and calculations
src/icons.js     Interface icons
src/styles.css   Responsive visual system
index.html       Site entry point
vercel.json      Vercel build settings
~~~

## Data and scope

This is a self-contained demonstration. The match, shot coordinates and poll totals are illustrative. Cricket Brain answers a limited set of questions using the simulated match state. It does not call an AI service. Predictions, votes, messages and the fan profile are saved in the current browser using local storage. They are not shared between visitors or devices.

For a production match service, replace the simulation in `src/data.js` with a licensed match feed and add a shared backend for accounts, messages, polls and predictions. The current version works without external services.

## GitHub workflow

~~~sh
git init
git add .
git commit -m "Add Krikbuzz Live cricket match centre"
git branch -M main
git remote add origin <YOUR_GITHUB_REPOSITORY_URL>
git push -u origin main
~~~

For an existing repository, copy these files into a new branch and review the changes before merging.
