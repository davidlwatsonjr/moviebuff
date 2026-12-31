import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import App from "./App";

jest.mock(
  "@mui/material/styles/ThemeProvider",
  () => require("@mui/material/styles").ThemeProvider,
);
jest.mock(
  "@mui/material/styles/createTheme",
  () => require("@mui/material/styles").createTheme,
);
jest.mock(
  "@mui/material/styles/useTheme",
  () => require("@mui/material/styles").useTheme,
);

const movieResponse = {
  ok: true,
  json: async () => ({ movies: [], plexMovies: [] }),
};

const requestParams = () =>
  new URL(global.fetch.mock.calls.at(-1)[0]).searchParams;

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue(movieResponse);
  global.IntersectionObserver = jest.fn(() => ({
    observe: jest.fn(),
    disconnect: jest.fn(),
  }));
});

afterEach(() => {
  delete global.fetch;
  delete global.IntersectionObserver;
  window.history.replaceState(null, "", "/");
  localStorage.clear();
});

test("shows the app name as the page heading", async () => {
  render(<App />);
  expect(
    await screen.findByRole("heading", { level: 1, name: "Movie Buff" }),
  ).toBeVisible();
});

test("clears applied filters from a deep link and preserves search and sort", async () => {
  window.history.replaceState(
    null,
    "",
    "/?q=moon&min_rating=7&genre=Sci-Fi&lang=fr&sort=title&order=asc",
  );
  render(<App />);

  expect(
    screen.getByRole("button", { name: "Clear genre: Sci-Fi" }),
  ).toBeVisible();
  expect(
    screen.getByRole("button", { name: "Clear language: French" }),
  ).toBeVisible();
  expect(
    screen.getByRole("button", { name: /clear minimum rating:.*7\.0\+/i }),
  ).toBeVisible();

  fireEvent.click(
    screen.getByRole("button", { name: "Clear language: French" }),
  );
  expect(window.location.search).toBe(
    "?q=moon&min_rating=7&genre=Sci-Fi&sort=title&order=asc",
  );
  expect(requestParams().get("language")).toBe("");
  expect(requestParams().get("genre")).toBe("Sci-Fi");

  fireEvent.click(screen.getByRole("button", { name: "Clear genre: Sci-Fi" }));
  fireEvent.click(
    screen.getByRole("button", { name: /clear minimum rating:.*7\.0\+/i }),
  );
  expect(
    screen.queryByRole("group", { name: "Applied filters" }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Filters" })).toHaveFocus();
  expect(window.location.search).toBe("?q=moon&sort=title&order=asc");
  expect(localStorage.getItem("movieBuffLastSearch")).toBe(
    window.location.search,
  );
  expect(requestParams().get("query_term")).toBe("moon");
  expect(requestParams().get("sort_by")).toBe("title");
  expect(requestParams().get("order_by")).toBe("asc");
  expect(requestParams().get("minimum_rating")).toBe("0");
  expect(requestParams().get("genre")).toBe("");
  expect(requestParams().get("page")).toBe("1");
  await waitFor(() =>
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument(),
  );
});

test("clearing while loading replaces the pending request", async () => {
  window.history.replaceState(null, "", "/?genre=Drama");
  let resolveRequest;
  global.fetch.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
  );
  render(<App />);

  fireEvent.click(screen.getByRole("button", { name: "Clear genre: Drama" }));
  expect(global.fetch.mock.calls[0][1].signal.aborted).toBe(true);
  expect(requestParams().get("genre")).toBe("");
  expect(localStorage.getItem("movieBuffLastSearch")).toBeNull();
  await waitFor(() =>
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument(),
  );

  await act(async () => {
    resolveRequest({
      ok: true,
      json: async () => ({
        movies: [
          {
            url: "https://example.com/stale",
            title: "Stale result",
            language: "en",
          },
        ],
        plexMovies: [],
      }),
    });
  });
  expect(screen.queryByText("Stale result")).not.toBeInTheDocument();
});

test("continues after an empty batch and retries the same failed page", async () => {
  const movie = {
    url: "https://example.com/match",
    title: "French match",
    language: "fr",
    torrents: [],
  };
  const response = (movies, nextPage) => ({
    ok: true,
    json: async () => ({ movies, nextPage, plexMovies: [] }),
  });
  window.history.replaceState(null, "", "/?lang=fr&min_rating=bad&sort=bad");
  global.fetch
    .mockResolvedValueOnce(response([], 4))
    .mockResolvedValueOnce(response([movie, movie], 5))
    .mockResolvedValueOnce({ ok: false, status: 502 })
    .mockResolvedValueOnce(response([movie], null));
  const consoleError = jest
    .spyOn(console, "error")
    .mockImplementation(() => {});
  try {
    render(<App />);
    const loadMore = () => screen.findByRole("button", { name: "Load more" });
    expect(requestParams().get("minimum_rating")).toBe("0");
    expect(requestParams().get("sort_by")).toBe("date_added");
    expect(screen.queryByText("No movies found.")).not.toBeInTheDocument();
    fireEvent.click(await loadMore());
    expect(requestParams().get("page")).toBe("4");
    expect(await screen.findByText("French match")).toBeVisible();

    fireEvent.click(await loadMore());
    const retry = await screen.findByRole("button", { name: "Retry" });
    expect(screen.getByText("French match")).toBeVisible();
    expect(requestParams().get("page")).toBe("5");
    fireEvent.click(retry);
    expect(requestParams().get("page")).toBe("5");
    await waitFor(() =>
      expect(screen.queryByRole("progressbar")).not.toBeInTheDocument(),
    );
    expect(screen.getAllByText("French match")).toHaveLength(1);
    expect(
      screen.queryByRole("button", { name: "Load more" }),
    ).not.toBeInTheDocument();
  } finally {
    consoleError.mockRestore();
  }
});

test("Back dismisses Filters and retains filter edits and their deep link", async () => {
  window.history.replaceState(null, "", "/?q=moon");
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Filters", exact: true }));
  const dialog = screen.getByRole("dialog");
  expect(dialog).toBeVisible();
  fireEvent.mouseDown(screen.getByRole("combobox", { name: "Genre" }));
  fireEvent.click(await screen.findByRole("option", { name: "Drama" }));
  const editedUrl = window.location.href;
  expect(new URL(editedUrl).searchParams.get("genre")).toBe("Drama");
  window.history.back();
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  expect(window.location.href).toBe(editedUrl);
  expect(
    screen.getByRole("button", { name: "Clear genre: Drama" }),
  ).toBeVisible();
});

test("announces an empty result and clears search and filters from it", async () => {
  window.history.replaceState(
    null,
    "",
    "/?q=zzzz&min_rating=9&genre=War&sort=title&order=asc",
  );
  render(<App />);
  fireEvent.click(
    await screen.findByRole("button", { name: "Clear search and filters" }),
  );
  expect(window.location.search).toBe("?sort=title&order=asc");
  expect(screen.getByRole("textbox", { name: "Search movies" })).toHaveValue(
    "",
  );
  expect(requestParams().get("query_term")).toBe("");
  expect(requestParams().get("genre")).toBe("");
  expect(requestParams().get("minimum_rating")).toBe("0");
  expect(requestParams().get("sort_by")).toBe("title");
  expect(await screen.findByText("No movies found.")).toBeVisible();
  expect(screen.getByRole("status")).toHaveTextContent("No movies found");
  // Nothing is left to clear.
  expect(
    screen.queryByRole("button", { name: "Clear search and filters" }),
  ).not.toBeInTheDocument();
});

test("names the toolbar controls and the sort direction", async () => {
  render(<App />);
  expect(screen.getByRole("search")).toBeVisible();
  expect(screen.getByRole("group", { name: "Filter and sort" })).toBeVisible();
  const sort = screen.getByRole("combobox", { name: /sort by/i });
  expect(sort).toHaveTextContent("Date Added");
  expect(screen.getByTitle("descending")).toBeInTheDocument();
  await screen.findByText("No movies found.");
});

test("shows Plex movies above the main movie list", async () => {
  global.fetch.mockResolvedValue({
    ok: true,
    json: async () => ({
      movies: [
        {
          url: "https://example.com/catalog",
          title: "Catalog movie",
          language: "en",
          torrents: [],
        },
      ],
      plexMovies: [
        {
          url: "https://example.com/plex",
          title: "Library movie",
          year: 2016,
          audienceRating: 8,
        },
      ],
      nextPage: null,
    }),
  });
  render(<App />);
  const plexHeading = await screen.findByRole("button", {
    name: "Plex Movies",
  });
  const catalogMovie = screen.getByText("Catalog movie");
  expect(screen.getByTitle("Library movie")).toBeVisible();
  expect(
    plexHeading.compareDocumentPosition(catalogMovie) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
});
