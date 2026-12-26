# QuizMint for Vercel

This standalone Next.js app contains 30 multiple-choice questions, server-side grading, PostgreSQL storage and organizer-only Excel downloads. Each start creates a new attempt. The name and phone number are self-reported. There is no OTP verification.

## Deploy

1. Extract the ZIP. Use an empty GitHub repository or a clean branch. Upload the extracted files with package.json, package-lock.json and the app and public folders at the repository root. Avoid mixing in the previous Vinext, Cloudflare, Vite and PostCSS files.
2. Import that repository into Vercel. Choose Next.js, root ./ and leave Install Command, Build Command and Output Directory on automatic. The build command in package.json is next build. No custom output directory is required.
3. In the Vercel project, open Storage and connect a Neon Postgres database. Use the pooled connection URL. Confirm DATABASE_URL or POSTGRES_URL is present for Production in Settings > Environment Variables. Preserve the SSL settings in the URL. The database role needs permission to create the quizmint_attempts table on first use, then select, insert and update rows.
4. Add RESULTS_KEY as a private Production environment variable. Choose a new random organizer code of at least 24 characters. Keep both values private and out of GitHub. Do not use a NEXT_PUBLIC_ prefix. If using preview deployments configure separate test credentials for Preview.
5. Redeploy after configuring the variables. The build itself can finish before connecting the database. Registration needs a working database. Export also requires RESULTS_KEY.
6. Before sharing, try the live URL with example details. Finish the assessment. Select New participant, then Organizer, enter RESULTS_KEY and click Download Excel. Check the marks, phone number and answers.

## Local setup

Use Node.js 24 and npm. Create .env.local in the project root with DATABASE_URL and RESULTS_KEY on separate lines in KEY=value format. Use a separate development database. Run npm ci and npm run dev. Open http://localhost:3000. For a production check run npm run build and then npm start.

## Data

The database saves a row when a participant starts and records the answers and score at submission. A browser refresh in the same tab retains the unfinished quiz. Each Excel download is a new snapshot of all attempts in this database. Earlier Cloudflare data is separate. Keep the workbook private. Only collect phone numbers with participant permission.

## Edit

Questions are in app/api/quiz/questions.ts. The last number is the correct answer index (0 for A through 3 for D). Keep 30 questions. The interface is in app/page.tsx and app/globals.css.

## Tanglish

ZIP extract pannunga. Pudhu GitHub repo-la files upload pannunga. package.json first level-la irukkanum. Vercel-la Next.js select pannunga. Output Directory override off pannunga. Neon database connect pannitu RESULTS_KEY set pannunga. Redeploy pannina apram oru test quiz complete panni Excel download check pannunga.
