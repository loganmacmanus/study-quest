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
  testMix: Object.freeze({"1": 70, "4": 61, "6": 65, "7": 52, "9": 18, "15": 25, "17": 48, "19": 62, "21": 80, "22": 134, "24": 94, "T": 78, "V": 16, "F": 76, "PE": 26, "MO": 14})
});
