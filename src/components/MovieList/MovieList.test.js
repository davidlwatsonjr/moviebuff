import { act, render, screen, within } from "@testing-library/react";
import MovieList from "./MovieList";

const movie = (overrides) => ({
  url: "https://example.com/arrival",
  title: "Arrival",
  year: 2016,
  rating: 7.9,
  language: "en",
  torrents: [],
  ...overrides,
});

let intersect;
beforeEach(() => {
  global.IntersectionObserver = jest.fn((callback) => {
    intersect = () => act(() => callback([{ isIntersecting: true }]));
    return { observe: jest.fn(), disconnect: jest.fn() };
  });
});
afterEach(() => {
  delete global.IntersectionObserver;
});

test("renders before any movies are available", () => {
  render(<MovieList />);
  expect(screen.getByRole("list")).toBeInTheDocument();
  expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
});

test("labels only the rows that are already on Plex", () => {
  render(
    <MovieList
      movies={[
        movie({ plexEquivalent: { title: "Arrival" } }),
        movie({ url: "https://example.com/dune", title: "Dune" }),
      ]}
    />,
  );
  const [onPlex, notOnPlex] = screen.getAllByRole("listitem");
  const badge = within(onPlex).getByText("On Plex");
  expect(badge).toBeVisible();
  // The badge sits between the title and the year/rating line.
  const { DOCUMENT_POSITION_PRECEDING, DOCUMENT_POSITION_FOLLOWING } = Node;
  expect(
    badge.compareDocumentPosition(within(onPlex).getByText("Arrival")),
  ).toBe(DOCUMENT_POSITION_PRECEDING);
  expect(badge.compareDocumentPosition(within(onPlex).getByText(/2016/))).toBe(
    DOCUMENT_POSITION_FOLLOWING,
  );
  expect(within(notOnPlex).getByText("Dune")).toBeVisible();
  expect(within(notOnPlex).queryByText("On Plex")).not.toBeInTheDocument();
});

test("renders a movie that is missing optional metadata", () => {
  render(
    <MovieList
      movies={[movie({ language: undefined, torrents: undefined })]}
    />,
  );
  expect(screen.getByText("Arrival")).toBeVisible();
});

test("loads more on scroll only when idle and more is available", () => {
  const onLoadMore = jest.fn();
  const list = (props) => (
    <MovieList movies={[movie()]} onLoadMore={onLoadMore} page={1} {...props} />
  );
  const { rerender } = render(list({ hasMore: false, isLoading: false }));
  intersect();
  rerender(list({ hasMore: true, isLoading: true }));
  intersect();
  expect(onLoadMore).not.toHaveBeenCalled();
  rerender(list({ hasMore: true, isLoading: false }));
  intersect();
  expect(onLoadMore).toHaveBeenCalledTimes(1);
});
