# Algorithm Explorer – Smart Resource Optimizer

A beginner-friendly static website demonstrating four approaches to the 0/1 Knapsack Problem.

## Files
- `index.html` – page structure and project explanation
- `style.css` – responsive styling
- `script.js` – input validation, four algorithms, results and complexity explanations

## Run in VS Code
1. Extract this folder.
2. Open the folder in Visual Studio Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension and click **Go Live**.
4. Click **Load example**, then **Compare all four algorithms**.

No Node.js, backend, database or build step is required.

## Algorithms
1. Brute Force: enumerates every subset; O(2^n × n) time, O(n) auxiliary space.
2. Greedy: sorts by value/weight ratio and takes fitting items; O(n log n) time, O(n) space. It is a heuristic and is not always optimal for 0/1 Knapsack.
3. Dynamic Programming: table-based exact solution; O(nW) time and O(nW) space.
4. Backtracking: include/exclude search with a fractional upper-bound pruning rule; O(n × 2^n) worst-case time (including bound calculations) and O(n) recursion/selection space.

Here n is the number of items and W is the integer capacity. The app limits the input to 15 items and capacity 10,000 so the exact search and DP table remain practical for a classroom demo.

## Validation
- Capacity: integer from 1 to 10,000.
- Items: 1 to 15.
- Name: required, maximum 30 characters.
- Weight: positive integer.
- Value: non-negative integer.

## Deploy on GitHub Pages
1. Create a public GitHub repository, for example `algorithm-explorer`.
2. Upload `index.html`, `style.css`, and `script.js` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish. Your URL will look like `https://YOUR-USERNAME.github.io/algorithm-explorer/`.

## Deploy on Vercel (alternative)
1. Push the project to GitHub.
2. Sign in to Vercel using GitHub.
3. Choose **Add New → Project**, import the repository.
4. Keep the framework preset as **Other** and leave build/output settings empty/default for a static site.
5. Deploy. Vercel provides a public URL.

## Suggested submission
- Live URL: paste your GitHub Pages or Vercel URL.
- GitHub source: paste your public repository URL.
