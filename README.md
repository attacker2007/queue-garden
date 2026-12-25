# Queue Garden

An interactive event queue simulator for organizers planning markets, festivals, libraries and service desks. Adjust arrival rates, staffing and service times to see how a queue might develop.

## Try it

Visit [Queue Garden](https://attacker2007.github.io/queue-garden/).

Choose a preset, adjust the control room and inspect the live chart and metrics. Save named scenarios to compare staffing choices. Use **New run** to change the random seed. Export or import a JSON workspace from the Scenarios page.

## Run locally

The site uses plain HTML, CSS and JavaScript with no build step or external dependencies. Open `index.html` in a modern browser, or serve the folder with:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`. Browser storage is local to the browser and origin. Export a backup before clearing browser data.

## Model

The simulator uses a single first-in, first-out queue and identical parallel stations. Arrivals follow a Poisson process. The middle third of the arrival window uses the rush multiplier. Service times follow a gamma distribution with a configurable mean and variability. All arrivals eventually receive service.

Average wait and the 90th percentile include the wait of every arrival. Peak queue excludes people already in service. Utilization is busy station time divided by available station time during the arrival window. The chart samples the queue once per minute. Results are illustrative estimates and can differ from real events with breaks, priorities, no-shows or changing service rates.

## Tests

With Node.js 18 or later:

```powershell
npm test
```

Tests cover reproducibility, metric bounds, staffing changes, overloaded queues and workspace validation.

## Deploy

Publish the repository root to GitHub Pages using **Settings → Pages → Deploy from a branch → main → / (root)**. All assets use relative paths, so the site works under a repository subdirectory.

## License

MIT. See [LICENSE](LICENSE).
