import { replaceModalRoute } from "./modal-history.js";
import { useCallback, useEffect, useRef, useState } from "react";
import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import FilterListIcon from "@mui/icons-material/FilterList";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import CssBaseline from "@mui/material/CssBaseline";
import LinearProgress from "@mui/material/LinearProgress";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import ThemeProvider from "@mui/material/styles/ThemeProvider";
import createTheme from "@mui/material/styles/createTheme";
import Footer from "./components/Footer/Footer";
import MovieList from "./components/MovieList/MovieList";
import FilterDialog from "./components/FilterDialog/FilterDialog";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#3391ff",
    },
  },
});

const visuallyHidden = {
  position: "absolute",
  width: "1px",
  height: "1px",
  margin: "-1px",
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
};

const MOVIES_API_URL = "https://movies.davidlwatsonjr.com/movies";
// const MOVIES_API_URL = "http://localhost:8080/movies";

const MINIMUM_RATING_OPTIONS = new Array(10)
  .fill()
  .map((_, i) => ({ value: i, text: `⭐ ${i}.0+` }));

const GENRE_OPTIONS = [
  { value: "DEFAULT", text: "All" },
  { value: "Action", text: "Action" },
  { value: "Adventure", text: "Adventure" },
  { value: "Animation", text: "Animation" },
  { value: "Biography", text: "Biography" },
  { value: "Comedy", text: "Comedy" },
  { value: "Crime", text: "Crime" },
  { value: "Documentary", text: "Documentary" },
  { value: "Drama", text: "Drama" },
  { value: "Family", text: "Family" },
  { value: "Fantasy", text: "Fantasy" },
  { value: "Film-Noir", text: "Film Noir" },
  { value: "Game-Show", text: "Game Show" },
  { value: "History", text: "History" },
  { value: "Horror", text: "Horror" },
  { value: "Music", text: "Music" },
  { value: "Musical", text: "Musical" },
  { value: "Mystery", text: "Mystery" },
  { value: "News", text: "News" },
  { value: "Reality-TV", text: "Reality TV" },
  { value: "Romance", text: "Romance" },
  { value: "Sci-Fi", text: "Sci-Fi" },
  { value: "Short", text: "Short" },
  { value: "Sport", text: "Sport" },
  { value: "Talk-Show", text: "Talk Show" },
  { value: "Thriller", text: "Thriller" },
  { value: "War", text: "War" },
  { value: "Western", text: "Western" },
];

const LANGUAGE_OPTIONS = [
  { value: "DEFAULT", text: "All" },
  { value: "ab", text: "Abkhazian" },
  { value: "aa", text: "Afar" },
  { value: "af", text: "Afrikaans" },
  { value: "ak", text: "Akan" },
  { value: "sq", text: "Albanian" },
  { value: "am", text: "Amharic" },
  { value: "ar", text: "Arabic" },
  { value: "an", text: "Aragonese" },
  { value: "hy", text: "Armenian" },
  { value: "as", text: "Assamese" },
  { value: "av", text: "Avar" },
  { value: "ae", text: "Avestan" },
  { value: "ay", text: "Aymara" },
  { value: "az", text: "Azerbaijani" },
  { value: "bm", text: "Bambara" },
  { value: "ba", text: "Bashkir" },
  { value: "eu", text: "Basque" },
  { value: "be", text: "Belarusian" },
  { value: "bn", text: "Bengali" },
  { value: "bi", text: "Bislama" },
  { value: "nb", text: "Bokmål" },
  { value: "bs", text: "Bosnian" },
  { value: "br", text: "Breton" },
  { value: "bg", text: "Bulgarian" },
  { value: "my", text: "Burmese" },
  { value: "ca", text: "Catalan" },
  { value: "km", text: "Central Khmer" },
  { value: "ch", text: "Chamorro" },
  { value: "ce", text: "Chechen" },
  { value: "ny", text: "Chichewa" },
  { value: "zh", text: "Chinese" },
  { value: "cv", text: "Chuvash" },
  { value: "kw", text: "Cornish" },
  { value: "co", text: "Corsican" },
  { value: "cr", text: "Cree" },
  { value: "hr", text: "Croatian" },
  { value: "cs", text: "Czech" },
  { value: "da", text: "Danish" },
  { value: "dv", text: "Dhivehi" },
  { value: "dz", text: "Dzongkha" },
  { value: "en", text: "English" },
  { value: "eo", text: "Esperanto" },
  { value: "et", text: "Estonian" },
  { value: "ee", text: "Ewe" },
  { value: "fo", text: "Faroese" },
  { value: "fj", text: "Fijian" },
  { value: "fi", text: "Finnish" },
  { value: "nl", text: "Flemish dialects" },
  { value: "fr", text: "French" },
  { value: "ff", text: "Fulah" },
  { value: "gl", text: "Galician" },
  { value: "lg", text: "Ganda" },
  { value: "ka", text: "Georgian" },
  { value: "de", text: "German" },
  { value: "ki", text: "Gikuyu" },
  { value: "el", text: "Greek" },
  { value: "kl", text: "Greenlandic" },
  { value: "gn", text: "Guarani" },
  { value: "gu", text: "Gujarati" },
  { value: "ht", text: "Haitian Creole" },
  { value: "ha", text: "Hausa" },
  { value: "he", text: "Hebrew" },
  { value: "hz", text: "Herero" },
  { value: "hi", text: "Hindi" },
  { value: "ho", text: "Hiri Motu" },
  { value: "hu", text: "Hungarian" },
  { value: "is", text: "Icelandic" },
  { value: "io", text: "Ido (language)" },
  { value: "ig", text: "Igbo" },
  { value: "id", text: "Indonesian" },
  { value: "ia", text: "Interlingua" },
  { value: "ie", text: "Interlingue" },
  { value: "iu", text: "Inuktitut" },
  { value: "ik", text: "Inupiaq" },
  { value: "ga", text: "Irish" },
  { value: "it", text: "Italian" },
  { value: "ja", text: "Japanese" },
  { value: "jv", text: "Javanese" },
  { value: "kn", text: "Kannada" },
  { value: "kr", text: "Kanuri" },
  { value: "ks", text: "Kashmiri" },
  { value: "kk", text: "Kazakh" },
  { value: "rw", text: "Kinyarwanda" },
  { value: "ky", text: "Kirghiz" },
  { value: "kv", text: "Komi" },
  { value: "kg", text: "Kongo" },
  { value: "ko", text: "Korean" },
  { value: "kj", text: "Kuanyama" },
  { value: "ku", text: "Kurdish" },
  { value: "lo", text: "Lao" },
  { value: "la", text: "Latin" },
  { value: "lv", text: "Latvian" },
  { value: "li", text: "Limburgan" },
  { value: "ln", text: "Lingala" },
  { value: "lt", text: "Lithuanian" },
  { value: "lu", text: "Luba-Katanga" },
  { value: "lb", text: "Luxembourgish" },
  { value: "mk", text: "Macedonian" },
  { value: "mg", text: "Malagasy" },
  { value: "ms", text: "Malay" },
  { value: "ml", text: "Malayalam" },
  { value: "mt", text: "Maltese" },
  { value: "gv", text: "Manx" },
  { value: "mi", text: "Māori" },
  { value: "mr", text: "Marathi" },
  { value: "mh", text: "Marshallese" },
  { value: "ro", text: "Moldovan" },
  { value: "mn", text: "Mongolian" },
  { value: "na", text: "Nauru" },
  { value: "nv", text: "Navajo" },
  { value: "ng", text: "Ndonga" },
  { value: "ne", text: "Nepali" },
  { value: "nd", text: "North Ndebele" },
  { value: "se", text: "Northern Sami" },
  { value: "no", text: "Norwegian" },
  { value: "nn", text: "Nynorsk" },
  { value: "oc", text: "Occitan" },
  { value: "oj", text: "Ojibwa" },
  { value: "cu", text: "Old Church Slavonic" },
  { value: "or", text: "Oriya" },
  { value: "om", text: "Oromo" },
  { value: "os", text: "Ossetian" },
  { value: "pi", text: "Pali" },
  { value: "ps", text: "Pashto" },
  { value: "fa", text: "Persian" },
  { value: "pl", text: "Polish" },
  { value: "pt", text: "Portuguese" },
  { value: "pa", text: "Punjabi" },
  { value: "qu", text: "Quechua" },
  { value: "rm", text: "Romansh" },
  { value: "rn", text: "Rundi" },
  { value: "ru", text: "Russian" },
  { value: "sm", text: "Samoan" },
  { value: "sg", text: "Sango" },
  { value: "sa", text: "Sanskrit" },
  { value: "sc", text: "Sardinian" },
  { value: "gd", text: "Scottish Gaelic" },
  { value: "sr", text: "Serbian" },
  { value: "sn", text: "Shona" },
  { value: "ii", text: "Sichuan Yi" },
  { value: "sd", text: "Sindhi" },
  { value: "si", text: "Sinhala" },
  { value: "sk", text: "Slovak" },
  { value: "sl", text: "Slovene" },
  { value: "so", text: "Somali" },
  { value: "st", text: "Sotho" },
  { value: "nr", text: "South Ndebele" },
  { value: "es", text: "Spanish" },
  { value: "bo", text: "Standard Tibetan" },
  { value: "su", text: "Sundanese" },
  { value: "sw", text: "Swahili" },
  { value: "ss", text: "Swazi" },
  { value: "sv", text: "Swedish" },
  { value: "tl", text: "Tagalog" },
  { value: "ty", text: "Tahitian" },
  { value: "tg", text: "Tajik" },
  { value: "ta", text: "Tamil" },
  { value: "tt", text: "Tatar" },
  { value: "te", text: "Telugu" },
  { value: "th", text: "Thai" },
  { value: "ti", text: "Tigrinya" },
  { value: "to", text: "Tongan" },
  { value: "ts", text: "Tsonga" },
  { value: "tn", text: "Tswana" },
  { value: "tr", text: "Turkish" },
  { value: "tk", text: "Turkmen" },
  { value: "tw", text: "Twi" },
  { value: "ug", text: "Uighur" },
  { value: "uk", text: "Ukrainian" },
  { value: "ur", text: "Urdu" },
  { value: "uz", text: "Uzbek" },
  { value: "ve", text: "Venda" },
  { value: "vi", text: "Vietnamese" },
  { value: "vo", text: "Volapük" },
  { value: "wa", text: "Walloon" },
  { value: "cy", text: "Welsh" },
  { value: "fy", text: "West Frisian" },
  { value: "wo", text: "Wolof" },
  { value: "xh", text: "Xhosa" },
  { value: "yi", text: "Yiddish" },
  { value: "yo", text: "Yoruba" },
  { value: "za", text: "Zhuang" },
  { value: "zu", text: "Zulu" },
];

const SORT_BY_OPTIONS = [
  { value: "title", text: "Title", defaultOrderBy: "asc" },
  { value: "year", text: "Year", defaultOrderBy: "desc" },
  { value: "rating", text: "Rating", defaultOrderBy: "desc" },
  {
    value: "like_count",
    text: "Like Count",
    shortText: "Likes",
    defaultOrderBy: "desc",
  },
  {
    value: "date_added",
    text: "Date Added",
    shortText: "Added",
    defaultOrderBy: "desc",
  },
];

const defaultFilters = {
  minimumRating: 0,
  genre: "DEFAULT",
  language: "DEFAULT",
  sortBy: "date_added",
  orderBy: "desc",
};

const persistedMovies = JSON.parse(localStorage.getItem("movieBuffMovies"));
const persistMovies = (movies) =>
  localStorage.setItem("movieBuffMovies", JSON.stringify(movies));

// --- URL ↔ state helpers ---

// Map: URL param key → state field name
// q, min_rating, genre, lang, sort, order
const readUrlState = (search = window.location.search) => {
  const params = new URLSearchParams(search);
  const readOption = (key, options) =>
    options.find(({ value }) => String(value) === params.get(key))?.value ??
    null;
  return {
    q: params.get("q") ?? "",
    minimumRating: readOption("min_rating", MINIMUM_RATING_OPTIONS),
    genre: readOption("genre", GENRE_OPTIONS),
    language: readOption("lang", LANGUAGE_OPTIONS),
    sortBy: readOption("sort", SORT_BY_OPTIONS),
    orderBy: ["asc", "desc"].includes(params.get("order"))
      ? params.get("order")
      : null,
  };
};

const buildUrlSearch = ({
  q,
  minimumRating,
  genre,
  language,
  sortBy,
  orderBy,
}) => {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (minimumRating !== defaultFilters.minimumRating)
    params.set("min_rating", minimumRating);
  if (genre !== defaultFilters.genre) params.set("genre", genre);
  if (language !== defaultFilters.language) params.set("lang", language);
  if (sortBy !== defaultFilters.sortBy) params.set("sort", sortBy);
  if (orderBy !== defaultFilters.orderBy) params.set("order", orderBy);
  const str = params.toString();
  return str ? `?${str}` : "";
};

// --- Last-session restoration ---
// Runs at module load time, before React renders anything.
// If the user lands on the base URL (no params), check localStorage for a
// previously saved search string and redirect to it.  replace() is used so
// the bare URL is not pushed onto the history stack — pressing Back skips
// straight past it to wherever the user came from.
if (!window.location.search) {
  const lastSearch = localStorage.getItem("movieBuffLastSearch");
  if (lastSearch) {
    window.location.replace(window.location.pathname + lastSearch);
  }
}

function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  // Priority for initial values: URL params > defaultFilters
  const [queryTerm, setQueryTerm] = useState(() => readUrlState().q);
  const [searchedQueryTerm, setSearchedQueryTerm] = useState(
    () => readUrlState().q,
  );
  const [minimumRating, setMinimumRating] = useState(
    () => readUrlState().minimumRating ?? defaultFilters.minimumRating,
  );
  const [genre, setGenre] = useState(
    () => readUrlState().genre ?? defaultFilters.genre,
  );
  const [language, setLanguage] = useState(
    () => readUrlState().language ?? defaultFilters.language,
  );
  const [sortBy, setSortBy] = useState(
    () => readUrlState().sortBy ?? defaultFilters.sortBy,
  );
  const [orderBy, setOrderBy] = useState(
    () => readUrlState().orderBy ?? defaultFilters.orderBy,
  );
  const [movies, setMovies] = useState(persistedMovies);
  const [plexMovies, setPlexMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [nextPage, setNextPage] = useState(null);
  const [failedPage, setFailedPage] = useState(null);
  const [paused, setPaused] = useState(false);
  const [partial, setPartial] = useState(false);
  const movieRequestRef = useRef(null);
  const filtersButtonRef = useRef(null);

  const loadMovieList = useCallback(
    async (pageNum) => {
      if (pageNum > 1 && movieRequestRef.current) return;
      movieRequestRef.current?.abort();
      const request = new AbortController();
      movieRequestRef.current = request;
      setIsLoading(true);
      setPage(pageNum);
      setFailedPage(null);

      const searchParams = new URLSearchParams({
        query_term: searchedQueryTerm,
        minimum_rating: minimumRating,
        genre: genre === defaultFilters.genre ? "" : genre,
        language: language === defaultFilters.language ? "" : language,
        sort_by: sortBy,
        order_by: orderBy,
        page: pageNum,
        continuation: "1",
      });
      const url = `${MOVIES_API_URL}?${searchParams}`;

      try {
        const moviesResponse = await fetch(url, { signal: request.signal });
        if (!moviesResponse.ok) {
          throw new Error(`Movies API returned ${moviesResponse.status}`);
        }
        const {
          movies: newMovies,
          plexMovies: newPlexMovies,
          nextPage: continuation,
          partial: incomplete,
        } = await moviesResponse.json();
        if (request.signal.aborted) return;

        if (!Array.isArray(newMovies) || !Array.isArray(newPlexMovies)) {
          throw new Error("Invalid movie catalog response");
        }
        if (pageNum === 1) {
          const uniqueMovies = [
            ...new Map(newMovies.map((movie) => [movie.url, movie])).values(),
          ];
          setMovies(uniqueMovies);
          setPlexMovies(newPlexMovies);
          persistMovies(uniqueMovies);
        } else {
          setMovies((prev) => {
            const seen = new Set(prev.map((movie) => movie.url));
            return [
              ...prev,
              ...newMovies.filter((movie) => {
                if (seen.has(movie.url)) return false;
                seen.add(movie.url);
                return true;
              }),
            ];
          });
        }
        setNextPage(
          continuation === undefined
            ? newMovies.length
              ? pageNum + 1
              : null
            : Number.isSafeInteger(continuation) && continuation > pageNum
              ? continuation
              : null,
        );
        setPaused(!newMovies.length);
        setPartial((previous) =>
          pageNum === 1 ? Boolean(incomplete) : previous || Boolean(incomplete),
        );
      } catch (error) {
        if (request.signal.aborted) return;
        console.error(error);
        setFailedPage(pageNum);
      } finally {
        if (movieRequestRef.current === request) {
          movieRequestRef.current = null;
          setIsLoading(false);
        }
      }
    },
    [searchedQueryTerm, minimumRating, genre, language, sortBy, orderBy],
  );

  // Fresh load whenever filters/search change.
  useEffect(() => {
    setNextPage(null);
    setPaused(false);
    setPartial(false);
    loadMovieList(1);
    return () => {
      movieRequestRef.current?.abort();
      movieRequestRef.current = null;
    };
  }, [loadMovieList]);

  const loadNextPage = useCallback(() => {
    if (nextPage !== null && !failedPage) loadMovieList(nextPage);
  }, [failedPage, loadMovieList, nextPage]);

  // Keep localStorage in sync with the active search/filter state.
  // The module-level redirect reads this key when the user next visits the
  // base URL, restoring their last session transparently.
  // When all values match defaultFilters, buildUrlSearch returns "" and the
  // key is removed — preventing a redirect for a fully-reset state.
  useEffect(() => {
    const search = buildUrlSearch({
      q: searchedQueryTerm,
      minimumRating,
      genre,
      language,
      sortBy,
      orderBy,
    });
    if (search) {
      localStorage.setItem("movieBuffLastSearch", search);
    } else {
      localStorage.removeItem("movieBuffLastSearch");
    }
  }, [searchedQueryTerm, minimumRating, genre, language, sortBy, orderBy]);

  // Sync all state back from the URL when the user navigates with Back/Forward.
  useEffect(() => {
    const handlePopState = () => {
      const {
        q,
        minimumRating: minR,
        genre: g,
        language: lang,
        sortBy: sort,
        orderBy: ord,
      } = readUrlState();
      setQueryTerm(q);
      setSearchedQueryTerm(q);
      setMinimumRating(minR ?? defaultFilters.minimumRating);
      setGenre(g ?? defaultFilters.genre);
      setLanguage(lang ?? defaultFilters.language);
      setSortBy(sort ?? defaultFilters.sortBy);
      setOrderBy(ord ?? defaultFilters.orderBy);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleQueryTermChange = (event) => {
    setQueryTerm(event.target.value);
  };

  const handleSearch = () => {
    setSearchedQueryTerm(queryTerm);
    // Search submissions create a new history entry so Back returns to the
    // previous search.
    const search = buildUrlSearch({
      q: queryTerm,
      minimumRating,
      genre,
      language,
      sortBy,
      orderBy,
    });
    window.history.pushState(null, "", search || window.location.pathname);
  };

  const handleSortByChange = (sortByOption) => {
    const newOrderBy =
      sortByOption.value === sortBy
        ? orderBy === "asc"
          ? "desc"
          : "asc"
        : sortByOption.defaultOrderBy;
    const newSortBy = sortByOption.value;
    setOrderBy(newOrderBy);
    setSortBy(newSortBy);
    // Filter/sort tweaks replace the current entry; no new Back-button stop.
    const search = buildUrlSearch({
      q: searchedQueryTerm,
      minimumRating,
      genre,
      language,
      sortBy: newSortBy,
      orderBy: newOrderBy,
    });
    replaceModalRoute(null, "", search || window.location.pathname);
  };

  const handleFiltersChange = ({
    genre: newGenre = genre,
    language: newLanguage = language,
    minimumRating: newMinimumRating = minimumRating,
  }) => {
    setGenre(newGenre);
    setLanguage(newLanguage);
    setMinimumRating(newMinimumRating);
    const search = buildUrlSearch({
      q: searchedQueryTerm,
      minimumRating: newMinimumRating,
      genre: newGenre,
      language: newLanguage,
      sortBy,
      orderBy,
    });
    replaceModalRoute(null, "", search || window.location.pathname);
  };

  const clearFilters = (filters) => {
    filtersButtonRef.current.focus();
    handleFiltersChange(filters);
  };

  const clearSearchAndFilters = () => {
    filtersButtonRef.current.focus();
    setQueryTerm("");
    setSearchedQueryTerm("");
    setGenre(defaultFilters.genre);
    setLanguage(defaultFilters.language);
    setMinimumRating(defaultFilters.minimumRating);
    // Like a search submission, this is a Back-button stop.
    const search = buildUrlSearch({ ...defaultFilters, sortBy, orderBy });
    window.history.pushState(null, "", search || window.location.pathname);
  };

  const activeFilters = [
    { key: "genre", name: "genre", value: genre, options: GENRE_OPTIONS },
    {
      key: "language",
      name: "language",
      value: language,
      options: LANGUAGE_OPTIONS,
    },
    {
      key: "minimumRating",
      name: "minimum rating",
      value: minimumRating,
      options: MINIMUM_RATING_OPTIONS,
    },
  ].filter(({ key, value }) => value !== defaultFilters[key]);
  const hasActiveFilters = activeFilters.length > 0;
  const directionLabel = orderBy === "asc" ? "ascending" : "descending";

  let statusMessage = "";
  if (isLoading) {
    statusMessage = page > 1 ? "Loading more movies" : "Loading movies";
  } else if (!failedPage && movies) {
    if (movies.length) {
      statusMessage = `${movies.length} ${movies.length === 1 ? "movie" : "movies"} shown`;
    } else if (nextPage === null) {
      statusMessage = "No movies found";
    } else {
      statusMessage = "No matches yet. Load more to keep searching.";
    }
  }

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline enableColorScheme />
      {isLoading && page === 1 && (
        <Box position="fixed" top={0} left={0} right={0}>
          <LinearProgress />
        </Box>
      )}
      <Container component="main" maxWidth="md" sx={{ textAlign: "center" }}>
        <Box component="header">
          <Typography component="h1" variant="h4" padding={2}>
            Movie List
          </Typography>
          <Stack spacing={2} direction="row" role="search">
            <TextField
              size="small"
              fullWidth
              autoFocus
              placeholder="Search movies..."
              inputProps={{ "aria-label": "Search movies" }}
              value={queryTerm}
              onChange={handleQueryTermChange}
              onFocus={(event) => event.target.select()}
              onKeyUp={(event) => {
                if (event.key === "Enter") {
                  handleSearch();
                  event.target.select();
                }
              }}
            />
            <Button variant="contained" color="primary" onClick={handleSearch}>
              Search
            </Button>
          </Stack>
          <Stack
            spacing={hasActiveFilters ? { xs: 0.5, sm: 1 } : 2}
            role="group"
            aria-label="Filter and sort"
            direction="row"
            justifyContent="end"
            alignItems="center"
            marginTop={2}
          >
            {hasActiveFilters && (
              <>
                <Stack
                  role="group"
                  aria-label="Applied filters"
                  direction="row"
                  spacing={0.5}
                  sx={{
                    minWidth: 0,
                    overflowX: "auto",
                    py: 0.5,
                    px: 0.5,
                  }}
                >
                  {activeFilters.map(({ key, name, value, options }) => {
                    const label =
                      options.find((option) => option.value === value)?.text ??
                      String(value);
                    const clearFilter = () =>
                      clearFilters({ [key]: defaultFilters[key] });
                    return (
                      <Chip
                        key={key}
                        label={label}
                        aria-label={`Clear ${name}: ${label}`}
                        variant="outlined"
                        onClick={clearFilter}
                        onDelete={clearFilter}
                        sx={{ flexShrink: 0, maxWidth: "none" }}
                      />
                    );
                  })}
                </Stack>
              </>
            )}
            <Button
              variant="outlined"
              startIcon={<FilterListIcon />}
              ref={filtersButtonRef}
              aria-label="Filters"
              onClick={() => setIsFilterDialogOpen(true)}
              sx={{
                flexShrink: 0,
                minWidth: hasActiveFilters ? { xs: 40, sm: 64 } : undefined,
                px: hasActiveFilters ? { xs: 1, sm: "15px" } : undefined,
                alignSelf: "stretch",
                "& .MuiButton-startIcon": hasActiveFilters
                  ? { ml: { xs: 0, sm: "-4px" }, mr: { xs: 0, sm: 1 } }
                  : undefined,
              }}
            >
              <Box
                component="span"
                sx={{
                  display: hasActiveFilters
                    ? { xs: "none", sm: "inline" }
                    : "inline",
                }}
              >
                Filters
              </Box>
            </Button>
            <FilterDialog
              open={isFilterDialogOpen}
              onClose={() => setIsFilterDialogOpen(false)}
              genres={GENRE_OPTIONS}
              selectedGenre={genre}
              onGenreChange={(genre) => handleFiltersChange({ genre })}
              languages={LANGUAGE_OPTIONS}
              selectedLanguage={language}
              onLanguageChange={(language) => handleFiltersChange({ language })}
              ratings={MINIMUM_RATING_OPTIONS}
              minimumRating={minimumRating}
              onMinimumRatingChange={(minimumRating) =>
                handleFiltersChange({ minimumRating })
              }
            />
            <Select
              value={sortBy}
              inputProps={{ "aria-label": "Sort by" }}
              sx={{
                flexShrink: 0,
                "& .MuiSelect-select": hasActiveFilters
                  ? {
                      pl: { xs: 1, sm: 1.75 },
                      fontSize: { xs: "0.875rem", sm: "1rem" },
                    }
                  : undefined,
              }}
              renderValue={
                hasActiveFilters
                  ? (value) => {
                      const option = SORT_BY_OPTIONS.find(
                        (option) => option.value === value,
                      );
                      const DirectionIcon =
                        orderBy === "asc" ? ArrowUpwardIcon : ArrowDownwardIcon;
                      return (
                        option && (
                          <>
                            <Box
                              component="span"
                              sx={{ display: { xs: "none", sm: "inline" } }}
                            >
                              {option.text}
                            </Box>
                            <Box
                              component="span"
                              sx={{ display: { xs: "inline", sm: "none" } }}
                            >
                              {option.shortText ?? option.text}
                            </Box>{" "}
                            <DirectionIcon
                              fontSize="inherit"
                              titleAccess={directionLabel}
                            />
                          </>
                        )
                      );
                    }
                  : undefined
              }
            >
              {SORT_BY_OPTIONS.map((option) => {
                const DirectionIcon =
                  orderBy === "asc" ? ArrowUpwardIcon : ArrowDownwardIcon;

                return (
                  <MenuItem
                    key={option.value}
                    value={option.value}
                    onClick={() => handleSortByChange(option)}
                  >
                    {option.text}{" "}
                    {option.value === sortBy ? (
                      <DirectionIcon
                        fontSize="inherit"
                        titleAccess={directionLabel}
                      />
                    ) : null}
                  </MenuItem>
                );
              })}
            </Select>
          </Stack>
        </Box>
        {/* Always mounted so assistive technology announces each change. */}
        <Box role="status" sx={visuallyHidden}>
          {statusMessage}
        </Box>
        {plexMovies.length > 0 && (
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              Plex Movies
            </AccordionSummary>
            <AccordionDetails>
              <List>
                {plexMovies.map((movie) => (
                  <ListItem key={movie.url} disableGutters>
                    <ListItemText
                      primary={
                        <>
                          {movie.title} ({movie.year}){" - "}
                          {movie.audienceRating}/10
                        </>
                      }
                    ></ListItemText>
                  </ListItem>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>
        )}
        <MovieList
          movies={movies}
          isLoading={isLoading}
          hasMore={nextPage !== null && !paused && !failedPage}
          onLoadMore={loadNextPage}
          page={page}
        />
        {!isLoading && failedPage && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" onClick={() => loadMovieList(failedPage)}>
                Retry
              </Button>
            }
          >
            {failedPage === 1
              ? "Could not load movies."
              : "Could not load more movies."}
          </Alert>
        )}
        {!isLoading && !failedPage && nextPage !== null && (
          <Button onClick={loadNextPage}>Load more</Button>
        )}
        {!isLoading &&
          !failedPage &&
          nextPage === null &&
          movies?.length === 0 && (
            <Box paddingY={2}>
              <Typography>No movies found.</Typography>
              {(searchedQueryTerm || hasActiveFilters) && (
                <Button onClick={clearSearchAndFilters}>
                  Clear search and filters
                </Button>
              )}
            </Box>
          )}
        {partial && (
          <Alert severity="info">Some Plex matches are unavailable.</Alert>
        )}
        <Footer />
      </Container>
    </ThemeProvider>
  );
}

export default App;
