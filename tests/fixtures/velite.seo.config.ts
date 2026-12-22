import { defineConfig } from "velite";
import config from "../../velite.config";

// Spreads the shipped config, prepare() included, so removing the SEO check
// from it fails the test that builds this fixture.
export default defineConfig({
  ...config,
  root: "seo-content",
  output: {
    data: ".velite-seo",
    assets: ".velite-seo/static",
    base: "/static/",
    name: "[name]-[hash:8].[ext]",
    clean: true,
  },
});
