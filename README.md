# [Flashcards site](https://darrenmcewan.github.io/flashcards/)

A tiny zero-dependency flashcard quizzer. One HTML file, one CSS file, one JS file. Hostable on GitHub Pages.

## Deck format

- One card per line.
- First comma on the line splits **term** from **definition**.
- Terms cannot contain commas. Definitions can.
- Blank lines and lines without a comma are silently skipped.
- No header row.

Example:

```
bonjour,hello
au revoir,goodbye
chat,cat
oeuf,egg, hen fruit
```

## Usage

1. Open the app.
2. Paste your deck into the textarea, or upload a `.csv` / `.txt` file.
3. (Optional) Toggle "Show definition first" to flip the default direction.
4. Click **Start Quiz**.

In the quiz view:

- Click the card or **Flip** to reveal the other side.
- **Prev** / **Next** to navigate. Wraps at both ends.
- **New Deck** returns to the input screen.

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Space` | Flip current card |
| `←` | Previous card |
| `→` | Next card |

## Persistence

Your last-loaded deck and direction preference are stored in `localStorage` and restored on reload. Card order is re-shuffled every session.

## Run locally

No build step. Just open `index.html` in a browser:

```sh
open index.html
```
