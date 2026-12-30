(function () {
  const KEY = "teesra-lessons";
  const OPEN = ["कौन", "क्यों", "नाम", "मत ", "?", "…", "..."];

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{"runs":0,"lessons":[]}'); }
    catch (error) { return { runs: 0, lessons: [] }; }
  }

  function save(store) {
    localStorage.setItem(KEY, JSON.stringify(store));
  }

  function review(draft) {
    const text = (draft || "").trim();
    const first = text.split("\n")[0] || "";
    const problems = [];
    if (!text) problems.push("मसौदा खाली है।");
    if (first && !OPEN.some(function (beat) { return first.indexOf(beat) !== -1; })) {
      problems.push("हुक सवाल खुला नहीं छोड़ता। पहली पंक्ति डर बता देती है।");
    }
    if (!/भाग\s*[0-9०-९]+/.test(text)) problems.push("भाग नंबर नहीं लिखा।");
    if (text.indexOf("फ़ॉलो") === -1 && text.indexOf("फॉलो") === -1) problems.push("आखिर में फ़ॉलो की वजह नहीं है।");
    return { ok: problems.length === 0, hook: first, problems: problems };
  }

  function correct(draft) {
    const lines = (draft || "").split("\n").filter(function (line) { return line.trim(); });
    if (!lines.length) lines.push("रात 3 बजे");
    if (!OPEN.some(function (beat) { return lines[0].indexOf(beat) !== -1; })) {
      lines[0] = lines[0].replace(/[।.]$/, "") + "। फिर नाम किसका था?";
    }
    let body = lines.join("\n");
    if (!/भाग\s*[0-9०-९]+/.test(body)) body += "\nभाग 1 से देखो। अगला भाग तैयार है।";
    if (body.indexOf("फ़ॉलो") === -1 && body.indexOf("फॉलो") === -1) body += "\nअगला भाग कल रात 10 बजे। फ़ॉलो करो।";
    return body;
  }

  function remember(store, rule, detail) {
    if (store.lessons.some(function (item) { return item.rule === rule; })) return;
    store.lessons.push({ rule: rule, detail: detail });
  }

  function render(result) {
    const store = load();
    const panel = document.getElementById("improve");
    const lessons = store.lessons.map(function (item) {
      return "<li>" + item.detail + "</li>";
    }).join("") || "<li>अभी कोई सीख नहीं। पहली जाँच के बाद कंपनी याद रखेगी।</li>";
    panel.innerHTML =
      '<article class="card"><h2>हर कर्मचारी एक एजेंट</h2><p>Chairman से Document Controller तक हर सीट अपना काम करती है। कमज़ोर मसौदा वापस जाता है। जो गलती पकड़ी जाती है, कंपनी उसे अगली बार याद रखती है।</p>' +
      '<p class="why">आवाज़ और मॉडल किसी भी AI कंपनी के API से चल सकते हैं। चाबी इस पेज पर नहीं रखी जाती। मशीन पर AI_PROVIDER और AI_API_KEY सेट करो: openai, groq, openrouter, anthropic, gemini, या custom.</p></article>' +
      '<article class="card"><h2>मसौदा जाँचो</h2><textarea id="draft" rows="6">रात 3 बजे कुएँ से आवाज़ आई</textarea><div class="row"><button type="button" class="copy" id="run-loop">जाँचो और सुधारो</button></div>' +
      (result ? '<p class="meta">नतीजा: ' + result.status + " · चक्कर " + result.rounds + '</p><pre>' + result.draft + "</pre><ul>" + result.problems.map(function (item) { return "<li>" + item + "</li>"; }).join("") + "</ul>" : "") +
      "</article>" +
      '<article class="card"><h2>कंपनी की सीख</h2><p class="why">चक्कर: ' + store.runs + '</p><ul>' + lessons + "</ul></article>";
  }

  document.addEventListener("click", function (event) {
    if (event.target.id !== "run-loop") return;
    const draftBox = document.getElementById("draft");
    const original = draftBox.value;
    let draft = original;
    let checked = review(draft);
    const firstProblems = checked.problems.slice();
    let rounds = 0;
    while (!checked.ok && rounds < 3) {
      draft = correct(draft);
      checked = review(draft);
      rounds += 1;
    }
    const store = load();
    if (firstProblems.some(function (item) { return item.indexOf("हुक") !== -1; })) {
      remember(store, "hook-must-stay-open", "पहली पंक्ति में सवाल खुला रखो। डर पूरा मत बताओ।");
    }
    if (firstProblems.some(function (item) { return item.indexOf("फ़ॉलो") !== -1; })) {
      remember(store, "need-follow-card", "हर भाग के आखिर में फ़ॉलो और अगले भाग का समय लिखो।");
    }
    store.runs += 1;
    save(store);
    render({
      status: checked.ok ? "तैयार" : "अभी अधूरा",
      rounds: rounds,
      draft: draft,
      problems: checked.ok ? ["सुधार के बाद जाँच पास।"] : checked.problems
    });
  });

  window.TEESRA_LOOP = { render: render };
  render(null);
})();
