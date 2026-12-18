# ZeroHour

<div align="center">
  <img src="./src/assets/zerohour_preview.jpg" alt="ZeroHour Preview" width="100%" />
</div>

ZeroHour is a React-based application for creating and sharing countdown timers. The application state is maintained entirely through URL parameters, allowing timers to be shared simply by copying the link without the need for a backend database.

## Features

- **URL-Based State**: Timer configurations (start date, target, and title) are encoded in the URL (`?title=...&start=...&targetType=...&targetValue=...`), allowing for easy sharing and bookmarking without a backend.
- **High-Contrast UI**: Built with Tailwind CSS v4, supporting both Light and Dark modes with high legibility. Theme preferences are saved in `localStorage`.
- **Progress Tracking**: Displays time remaining, time elapsed, and a high-precision progress bar.
- **Native Date & Time Picker**: Uses native browser date and time selection with quick duration presets (`7d`, `14d`, `21d`, `30d`, `60d`, `90d`, `180d`, `365d`).

## Live Demo
Check out the project live at: [https://javchz.github.io/ZeroHour/](https://javchz.github.io/ZeroHour/)

## Tech Stack

- React + Vite
- Tailwind CSS v4
- `date-fns` for date manipulation
- Lucide React icons
- Atkinson Hyperlegible & Chivo Mono fonts

## Local Setup

### Prerequisites
- Node.js
- npm

### Installation
1. Clone the repository:
   ```sh
   git clone https://github.com/JavChz/ZeroHour.git
   cd ZeroHour
   ```
2. Install dependencies:
   ```sh
   npm install
   ```
3. Start the development server:
   ```sh
   npm run dev
   ```

### Deployment to GitHub Pages
To build and deploy to the `gh-pages` branch, run:
```sh
npm run deploy
```
This automatically runs `predeploy` (`npm run build`) to compile the production bundle into `dist/` and uses `gh-pages -d dist` to push it to the `gh-pages` branch.

## License
Distributed under the MIT License.
