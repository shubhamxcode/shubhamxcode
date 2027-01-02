# Shubham's World

The source of the game at https://shubhamxcode.github.io/shubhamxcode/play/

- `src/data.js` holds every fact, link and island. Start there to change what the game says.
- `src/landmarks.js` has the model on each island, `src/world.js` the islands and bridges, `src/main.js` the controls.
- `play/contributions.json` feeds Commit City. A GitHub Action refreshes it every day.

Build it with `npm install && npm run build`, which writes `play/game.js`.
