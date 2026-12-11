# BingeHub

https://github.com/user-attachments/assets/4d110e13-c0ba-41ce-9f6d-10164ad075c7

BingeHub CLI is a command-line tool for browsing and selecting your favorite movies, series or anime. It allows users to explore media content directly from the terminal.

### Pre-requisites

- [Node.js](https://nodejs.org/en) (v14 or higher)

## Installation

### via [npm](https://www.npmjs.com/package/bingehub-cli)

To install BingeHub CLI globally, use npm:

```bash
npm install -g bingehub
```

After installation, you can use the BingeHub CLI by typing `bingehub` in your terminal:

```bash
bingehub
```

### via Source

If you want to run the project directly from the source code:

- Clone the repository:

```bash
git clone https://github.com/aayushmanda/bingehub.git
cd bingehub
```

- Install the dependencies:

```bash
npm install
```

- Run the application:

```bash
npm start
```

> Media will open and play in your default web browser.

## Options

```bash
bingehub --browser Firefox      # macOS: any app name
bingehub -b firefox             # Linux / Windows: a browser command
```

`BINGEHUB_BROWSER` sets the same thing permanently, e.g. `export BINGEHUB_BROWSER=Firefox` in `~/.zshrc`.

### Blocking ads and pop-ups

The streaming pages are full of ads, pop-ups and fake "update your player" prompts. BingeHub only opens the link, so block them in the browser it opens:

1. Install [uBlock Origin](https://ublockorigin.com/) in Firefox (Chrome only allows the weaker uBlock Origin Lite).
2. Run `bingehub --browser Firefox` (or set `BINGEHUB_BROWSER`), so streams always open there.
3. Never download or install anything the page offers.

### TMDB token

Searches use a shared TMDB token. To use your own, set `TMDB_API_TOKEN` to your TMDB read-access token.

## Development

```bash
npm test
```

## API Integration

BingeHub CLI fetches data from popular media APIs such as [TMDB (The Movie Database)](https://www.themoviedb.org/) and [VidSrc](https://vidsrc.icu/) to provide up-to-date content.
