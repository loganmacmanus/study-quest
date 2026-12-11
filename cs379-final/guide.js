/* Guide settings for cs379-final. Everything guide-specific the shared app needs lives here. */
window.CSQ_TITLE = "Study Quest";
window.GUIDE = Object.freeze({
  id: "cs379-final",
  name: "CS 379 Study Quest",
  short: "CS 379",
  test: "Final Exam",
  storageKey: "cs379f_q",
  legacyKeys: [],
  accent: "#2f6fd6",
  extraChapterNames: Object.freeze({"1": "Packets & DoS", "2": "Web & SQL", "3": "Crypto/PKI", "4": "Recon/Scans", "5": "Malware/Persist", "6": "Wi-Fi", "7": "Passwords/Auth", "8": "Enum/Windows", "9": "Phishing & SE", "10": "TCP/IP basics", "11": "Ethics/Scope", "PH": "Physical/Wipe"}),
  /* quizzes and tests lean like the exam: the real exam: 110 questions by category */
  testMix: Object.freeze({"1": 25, "2": 21, "3": 16, "4": 10, "5": 9, "6": 7, "7": 5, "8": 5, "9": 4, "10": 3, "11": 3, "PH": 2})
});
