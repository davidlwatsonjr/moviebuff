# Movie Buff — Project handoff

Updated December 13, 2026.

## Start here

Movie Buff is a React and Material UI web app built with Create React App. It uses a dark theme, a paginated movie list and Plex match indicators. The UI lives in this repository. The separate Movies API serves the catalog at `https://movies.davidlwatsonjr.com/movies`.

- Production web app: [moviebuff.davidlwatsonjr.com](https://moviebuff.davidlwatsonjr.com)
- Entry point: `src/App.js`. The Filters dialog is in `src/components/FilterDialog/FilterDialog.js`.
- Product priorities and release history are maintained under **Projects / Movie Buff** in Google Drive. Update the handoff there after material changes.

## Filter behavior

- Genre, language and minimum rating are the dialog filters. Applied filter chips share the Filters and Sort row. On narrow screens, swipe the chip area or Tab through its controls. The Filters button has an icon-only presentation there when chips are shown, and longer sort names use compact labels.
- Each chip removes its filter, keeps search and sort, and returns focus to Filters.
- The URL keys are `q`, `min_rating`, `genre`, `lang`, `sort`, and `order`. Search submissions add a history entry. Filter and sort edits replace the current entry. Back/Forward restores URL state. The last URL search is saved under `movieBuffLastSearch`.
- Catalog requests use `query_term`, `minimum_rating`, `genre`, `language`, `sort_by`, `order_by`, and `page`, with `continuation=1`. Follow the API's `nextPage` cursor. If a batch has no matches and there is a next page, Load more continues the search. Retry requests the failed page without dropping previous results. A filter change restarts at page 1 and supersedes the previous request, including an in-flight pagination request. Default genre and language are sent as empty strings, and default minimum rating is `0`.

## Develop and release

1. Run `npm ci` and `npm start`. By default the app calls the deployed Movies API.
2. Run `npm run lint`, `CI=true npm run build`, and `CI=true npm test -- --watchAll=false --runInBand`. The full suite gates every pull request and release. It covers deep links, filter removal, URL and saved-session behavior, pagination and retry, empty results, Plex row labels and copied links.
3. Verify the toolbar at narrow and desktop widths with a long language label and all three filters active. Check individual removal, keyboard focus, dialog changes, Back/Forward and pagination against the API.
4. Push source changes directly to `main`. Deploy Movie Buff builds the static site, runs lint and the full test suite, and publishes it through the `github-pages` environment. Pushes that change only docs or non-deploy workflows do not deploy. Set GitHub Pages Source to GitHub Actions under Settings → Pages and retain `moviebuff.davidlwatsonjr.com`. Record the shipped commit and production smoke checks in the Drive handoff.
