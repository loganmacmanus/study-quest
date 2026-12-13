/* Guide settings for ma224-final. Everything guide-specific the shared app needs lives here. */
window.CSQ_TITLE = "Study Quest";
window.GUIDE = Object.freeze({
  id: "ma224-final",
  name: "MA 224 Study Quest",
  short: "MA 224",
  test: "Final Exam",
  storageKey: "ma224f_q",
  legacyKeys: [],
  accent: "#2f7d5b",
  look: "chalk",
  defaultTheme: "dark",
  kindNames: Object.freeze({ s: ["Problem", "Problems"] }),
  xTab: Object.freeze(["📝", "Practice"]),
  extraChapterNames: Object.freeze({"SY": "Symbols", "CO": "Concepts", "SO": "Set Ops", "CE": "Counterexamples", "TT": "Truth Tables", "C8": "Ch 8 Calc", "PR": "Proofs", "RS": "RSA"}),
  /* quizzes and tests lean like the exam outline (share of the 77-question exam per section) */
  testMix: Object.freeze({"SY": 13, "CO": 26, "SO": 4, "CE": 5, "TT": 5, "C8": 15, "PR": 21, "RS": 11})
});
