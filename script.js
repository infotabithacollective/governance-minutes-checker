// The governance essentials the checker looks for, with trustee-friendly feedback.
const checks = [
  {
    title: "Decisions recorded",
    patterns: [/\bdecision(s)?\b/i, /\bagreed\b/i, /\bresolved\b/i, /\bapproved\b/i, /\bendorsed\b/i],
    partial: [/\bdiscuss(ed|ion)?\b/i, /\bconsider(ed|ation)?\b/i],
    pass: "A decision or agreement appears to have been recorded.",
    attention: "There may be a decision, but make the final agreement explicit.",
    missing: "Record what the trustees decided or agreed.",
    example: "Decision: The trustees approved the revised reserves policy."
  },
  {
    title: "Actions recorded",
    patterns: [/\baction(s)?\b/i, /\bto do\b/i, /\bfollow[- ]?up\b/i, /\bwill\b/i, /\btask(s)?\b/i],
    partial: [/\bplan(ned|s)?\b/i, /\bproposal\b/i],
    pass: "Actions or follow-up work are clearly mentioned.",
    attention: "A possible action is mentioned; set it out as a clear action.",
    missing: "Add the practical actions that need to happen after the meeting.",
    example: "Action: Update the safeguarding policy and circulate the final draft."
  },
  {
    title: "Action owners named",
    patterns: [/\baction\b[^.\n]{0,100}\b(owner|lead|assigned|responsible|chair|treasurer|secretary|[A-Z][a-z]+)\b/i, /\b[A-Z][a-z]+\s+(will|to)\b/],
    partial: [/\b(owner|lead|assigned|responsible)\b/i],
    pass: "At least one action looks to have a named owner.",
    attention: "An owner may be implied; name the person responsible for each action.",
    missing: "Name who will take each action.",
    example: "Owner: Priya Shah will update the safeguarding policy."
  },
  {
    title: "Deadlines or dates included",
    patterns: [/\bby\s+(the\s+)?\d{1,2}(st|nd|rd|th)?\b/i, /\bdeadline\b/i, /\bdue\b/i, /\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/, /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i],
    partial: [/\b(soon|later|future|upcoming)\b/i],
    pass: "A date or deadline has been included.",
    attention: "A time reference is present; use a specific date where possible.",
    missing: "Include deadlines or key dates for actions and decisions.",
    example: "Deadline: Priya Shah will circulate the draft by 18 July 2026."
  },
  {
    title: "Conflicts of interest mentioned",
    patterns: [/\bconflict(s)? of interest\b/i, /\bdeclaration(s)? of interest\b/i, /\binterest(s)? declared\b/i, /\bno (conflict|interest)s?\b/i],
    partial: [/\binterest\b/i],
    pass: "Conflicts or declarations of interest are mentioned.",
    attention: "An interest may be referenced; state how it was handled.",
    missing: "Note whether conflicts of interest were declared, even if there were none.",
    example: "Conflicts of interest: No conflicts were declared."
  },
  {
    title: "Next meeting or next steps included",
    patterns: [/\bnext meeting\b/i, /\bnext steps?\b/i, /\bmeeting closed\b/i, /\badjourned\b/i, /\bdate of next\b/i],
    partial: [/\bmeeting\b/i, /\bnext\b/i],
    pass: "The minutes include a next meeting or next steps.",
    attention: "The close of the meeting is noted; add the next meeting or clear next steps.",
    missing: "State the next meeting date or summarise the next steps.",
    example: "Next meeting: 10 September 2026 at 6.00pm."
  }
];

// Classify each essential as clearly present, worth clarifying, or missing.
function assessCheck(check, text) {
  if (check.patterns.some((pattern) => pattern.test(text))) return "pass";
  if (check.partial.some((pattern) => pattern.test(text))) return "attention";
  return "missing";
}

// Build the score, verdict and suggested wording after the trustee checks the minutes.
function displayResults() {
  const text = document.getElementById("minutes").value.trim();
  const results = document.getElementById("results");
  const prompt = document.getElementById("better-prompt");
  const list = document.getElementById("check-list");
  const summary = document.getElementById("summary");
  const score = document.getElementById("score");
  const verdict = document.getElementById("verdict");
  const checklist = document.getElementById("approval-checklist");

  results.hidden = false;
  prompt.hidden = false;
  checklist.hidden = false;
  list.innerHTML = "";

  if (!text) {
    summary.textContent = "Paste some minutes to begin.";
    score.textContent = "0 / 6";
    verdict.textContent = "Paste your draft minutes above and we’ll help you review the governance essentials.";
    list.innerHTML = '<li class="check-item missing"><h3>No minutes to check</h3><span class="status">Missing</span><p>Paste your meeting minutes into the box above, then try again.</p></li>';
    document.getElementById("prompt-text").textContent = "Start with the meeting notes, then make sure each decision, action, owner and deadline is clear.";
    return;
  }

  const outcomes = checks.map((check) => ({ ...check, status: assessCheck(check, text) }));
  const passed = outcomes.filter((item) => item.status === "pass").length;
  score.textContent = `${passed} / ${checks.length}`;
  summary.textContent = "governance essentials found";
  verdict.textContent = passed >= 5
    ? "Strong minutes — the main governance essentials are clearly in place."
    : passed >= 3
      ? "Usable but needs tightening — a few small improvements will make the record clearer before approval."
      : "Weak governance record — add the missing essentials so the minutes provide a clear record of trustee decisions.";

  outcomes.forEach((item) => {
    const statusLabel = item.status === "pass" ? "Pass" : item.status === "attention" ? "Needs attention" : "Missing";
    const explanation = item[item.status];
    const row = document.createElement("li");
    row.className = `check-item ${item.status}`;
    const example = item.status === "missing" ? `<p class="wording-example"><strong>Suggested wording:</strong> ${item.example}</p>` : "";
    row.innerHTML = `<h3>${item.title}</h3><span class="status">${statusLabel}</span><p>${explanation}</p>${example}`;
    list.appendChild(row);
  });

  const missingItems = outcomes.filter((item) => item.status !== "pass").map((item) => item.title.toLowerCase());
  document.getElementById("prompt-text").textContent = missingItems.length
    ? `Before finalising, consider adding or clarifying: ${missingItems.join(", ")}. A helpful pattern is: decision, action, named owner and deadline.`
    : "A strong foundation. Before finalising, make sure each decision is easy to trace to its action, named owner and deadline.";
}

// Run the review when requested.
document.getElementById("check-button").addEventListener("click", displayResults);

// Copy the trustee checklist, with a fallback for browsers that block clipboard access.
document.getElementById("copy-checklist").addEventListener("click", async () => {
  const items = [...document.querySelectorAll("#trustee-checklist li")].map((item) => `• ${item.textContent}`).join("\n");
  const message = document.getElementById("copy-message");
  const checklistText = `Before approving the minutes\n\n${items}`;

  try {
    await navigator.clipboard.writeText(checklistText);
    message.textContent = "Checklist copied.";
  } catch (error) {
    const helper = document.createElement("textarea");
    helper.value = checklistText;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    const copied = document.execCommand("copy");
    helper.remove();
    message.textContent = copied ? "Checklist copied." : "Select the checklist above to copy it.";
  }
});
