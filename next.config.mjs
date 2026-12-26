export default {
  devIndicators: false,
  ...(process.env.NETLIFY_STATIC === "1"
    ? { output: "export" }
    : process.env.VERCEL === "1" ? {} : { distDir: ".bahar-next" }),
}
