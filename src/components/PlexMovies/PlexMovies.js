import { useState } from "react";
import PropTypes from "prop-types";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";

const CARD_WIDTH = 128;

const clampLines = (lines) => ({
  display: "-webkit-box",
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: lines,
  overflow: "hidden",
  overflowWrap: "anywhere",
});

function Poster({ src, title }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <Box
        aria-hidden="true"
        sx={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: 1,
          textAlign: "center",
          color: "text.secondary",
        }}
      >
        <Typography variant="body2" sx={{ width: "100%", ...clampLines(6) }}>
          {title}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      component="img"
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      sx={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  );
}

Poster.propTypes = { src: PropTypes.string, title: PropTypes.string };

function PlexMovieCard({ movie, apiUrl }) {
  const { title, year, audienceRating, resolution, poster, url } = movie;
  const posterUrl = poster ? new URL(poster, apiUrl).href : null;
  const details = [year, audienceRating && `⭐ ${audienceRating}`]
    .filter(Boolean)
    .join(" · ");

  const card = (
    <>
      <Box
        sx={{
          position: "relative",
          aspectRatio: "2 / 3",
          borderRadius: 1,
          overflow: "hidden",
          bgcolor: "action.hover",
        }}
      >
        <Poster key={posterUrl} src={posterUrl} title={title} />
        {resolution && (
          <Chip
            component="span"
            label={resolution}
            size="small"
            sx={{
              position: "absolute",
              right: 4,
              bottom: 4,
              height: 20,
              color: "common.white",
              bgcolor: "rgba(0, 0, 0, 0.75)",
            }}
          />
        )}
      </Box>
      <Typography
        variant="body2"
        title={title}
        sx={{ marginTop: 0.5, ...clampLines(2) }}
      >
        {title}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {details}
      </Typography>
    </>
  );

  if (!url) return card;
  return (
    <Link
      href={url}
      target="_blank"
      rel="noreferrer"
      title="Open in Plex"
      color="inherit"
      underline="hover"
      sx={{ display: "block" }}
    >
      {card}
    </Link>
  );
}

PlexMovieCard.propTypes = {
  movie: PropTypes.object.isRequired,
  apiUrl: PropTypes.string.isRequired,
};

function PlexMovies({ movies, apiUrl }) {
  if (!movies.length) return null;

  return (
    <Accordion defaultExpanded>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        Plex Movies
      </AccordionSummary>
      <AccordionDetails>
        <Box
          component="ul"
          sx={{
            display: "flex",
            gap: 2,
            listStyle: "none",
            margin: 0,
            // Leaves room for focus outlines, which the scroll area would clip.
            padding: 0.5,
            overflowX: "auto",
          }}
        >
          {movies.map((movie) => (
            <Box
              component="li"
              key={movie.id ?? `${movie.title}-${movie.year}`}
              sx={{ flex: `0 0 ${CARD_WIDTH}px`, width: CARD_WIDTH }}
            >
              <PlexMovieCard movie={movie} apiUrl={apiUrl} />
            </Box>
          ))}
        </Box>
      </AccordionDetails>
    </Accordion>
  );
}

PlexMovies.propTypes = {
  movies: PropTypes.arrayOf(PropTypes.object).isRequired,
  apiUrl: PropTypes.string.isRequired,
};

export default PlexMovies;
