// Set TMDB_API_TOKEN to use your own TMDB read-access token
// (https://www.themoviedb.org/settings/api); the shared default below is public.
const DEFAULT_TOKEN =
  "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJmYWNkMmE1YWE0YmMwMzAyZjNhZmRlYTIwZGQ2YWRhZSIsInN1YiI6IjY1OTEyNjU1NjUxZmNmNWYxMzhlMWRjNyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.5boG-w-nlk-SWB8hvFeWq_DNRbrU6n5XEXleVQ1L1Sg";

export default {
  headers: {
    Authorization: `Bearer ${process.env.TMDB_API_TOKEN || DEFAULT_TOKEN}`,
  },
};
