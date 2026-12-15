/* Guide settings for sc141-final. Everything guide-specific the shared app needs lives here. */
window.CSQ_TITLE = "Study Quest";
window.GUIDE = Object.freeze({
  id: "sc141-final",
  name: "SC 141 Study Quest",
  short: "SC 141",
  test: "Final Exam",
  storageKey: "sc141f_q",
  legacyKeys: [],
  accent: "#5b4fd6",
  look: "cosmos",
  defaultTheme: "dark",
  extraChapterNames: Object.freeze({"T": "Time and Navig", "V": "Memory Verses", "F": "Bethlehem, Joshua", "PE": "People", "MO": "Messier"}),
  /* quizzes and tests lean like the exam: recent chapters (Ch 20-24, Time and Navigation, Bethlehem/Joshua) count double */
  testMix: Object.freeze({"1": 32, "4": 26, "6": 16, "7": 22, "9": 9, "15": 11, "17": 18, "19": 26, "21": 34, "22": 54, "24": 28, "T": 40, "V": 16, "F": 26, "PE": 15, "MO": 8})
});
