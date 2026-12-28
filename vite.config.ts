export default {
  base: "./",
  build: {
    rollupOptions: {
      input: [
        "index.html",
        "task1/index.html",
        "task2/index.html",
        "task3/index.html",
      ],
    },
  },
  test: { include: ["src/*.test.ts"] },
};
