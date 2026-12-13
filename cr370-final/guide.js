/* Guide settings for cr370-final. Everything guide-specific the shared app needs lives here. */
window.CSQ_TITLE = "Study Quest";
window.GUIDE = Object.freeze({
  id: "cr370-final",
  name: "CR 370 Study Quest",
  short: "CR 370",
  test: "Final Exam",
  storageKey: "cr370f_q",
  legacyKeys: [],
  accent: "#8a7a2c",
  look: "origins",
  extraChapterNames: Object.freeze({"IN": "Apologetics", "SR": "Sci, Religion", "CR": "Creation", "YE": "Young Earth", "AG": "Age of Earth", "LF": "Origin of Life", "EV": "Evolution", "VA": "Variation", "MA": "Mankind", "CO": "Corruption", "CA": "Catastrophe", "FO": "Fossils", "VR": "Verses", "KP": "Key Phrases", "PE": "People"}),
  /* quizzes and tests lean like the exam: the newest material (Catastrophe, Fossils) counts double */
  testMix: Object.freeze({"IN": 15, "SR": 41, "CR": 29, "YE": 52, "AG": 75, "LF": 17, "EV": 26, "VA": 45, "MA": 62, "CO": 29, "CA": 134, "FO": 48, "VR": 85, "KP": 16, "PE": 17})
});
