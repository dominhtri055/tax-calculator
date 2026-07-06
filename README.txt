Tax Calculator App - Final Project

Files included:
- index.html
- styles.css
- script.js
- bonus-email.txt

How to run the Tax-Bracket-App server:
1. Extract the downloaded Tax-Bracket-App zip file.
2. Open the extracted Tax-Bracket-App folder in VS Code.
3. Open the terminal in that folder.
4. Run npm install.
5. Run node index.js.
6. Confirm that http://localhost:3000 displays the tax bracket JSON.

How to run this Tax Calculator App:
1. Open the submit folder in VS Code.
2. Open index.html with Live Server, or open index.html in a browser.
3. Make sure the Tax-Bracket-App server is still running at http://localhost:3000.
4. Enter an annual income.
5. The app will automatically calculate federal tax, provincial tax, and total tax.

Important:
- script.js consumes the REST endpoint from http://localhost:3000.
- The tax calculation uses the tax bracket JSON returned by the server.
- The app resets the input and tax results if the income or calculation becomes Infinity.
