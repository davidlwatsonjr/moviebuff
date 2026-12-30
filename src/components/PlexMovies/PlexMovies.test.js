import { fireEvent, render, screen, within } from "@testing-library/react";
import PlexMovies from "./PlexMovies";

const API_URL = "https://api.example.com/movies";
const heat = {
  id: "1",
  title: "Heat",
  year: 1995,
  audienceRating: 9.4,
  resolution: "4K",
  poster: "/plex/posters/1/2?sig=abc",
  url: "https://app.plex.tv/desktop/#!/server/abc/details?key=1",
};

const renderMovies = (...movies) =>
  render(<PlexMovies movies={movies} apiUrl={API_URL} />);

test("renders nothing without Plex movies", () => {
  const { container } = renderMovies();
  expect(container).toBeEmptyDOMElement();
});

test("shows a movie's details and opens it in Plex", () => {
  renderMovies(heat);
  const link = screen.getByRole("link", { name: /Heat.*1995.*9\.4/ });
  expect(link).toHaveAttribute("href", heat.url);
  expect(link).toHaveAttribute("target", "_blank");
  expect(within(link).getByText("4K")).toBeVisible();
});

test("loads posters from the API or the catalog", () => {
  renderMovies(heat, {
    ...heat,
    id: "2",
    poster: "https://catalog.example.com/heat.jpg",
  });
  const posters = screen.getAllByAltText("");
  expect(posters.map((poster) => poster.getAttribute("src"))).toEqual([
    "https://api.example.com/plex/posters/1/2?sig=abc",
    "https://catalog.example.com/heat.jpg",
  ]);
});

test("falls back to a title tile when a poster fails", () => {
  renderMovies(heat);
  fireEvent.error(screen.getByAltText(""));
  expect(screen.queryByAltText("")).not.toBeInTheDocument();
  expect(screen.getAllByText("Heat")).toHaveLength(2);
});

test("still lists movies that have only a title and year", () => {
  renderMovies({ title: "Dune", year: 1984 }, { title: "Dune", year: 2021 });
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.getByText("1984")).toBeVisible();
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
});
