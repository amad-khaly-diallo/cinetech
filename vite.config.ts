import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        movies: resolve(__dirname, "movies.html"),
        series: resolve(__dirname, "series.html"),
        detail: resolve(__dirname, "detail.html"),
        favorites: resolve(__dirname, "favorites.html"),
      },
    },
  },
});
