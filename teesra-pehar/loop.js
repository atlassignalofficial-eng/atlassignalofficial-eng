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

  let providerLine = "Provider जाँच हो रही है।";

  function render(result) {
    const store = load();
    const panel = document.getElementById("improve");
    const lessons = store.lessons.map(function (item) {
      return "<li>" + item.detail + "</li>";
    }).join("") || "<li>अभी कोई सीख नहीं। पहली जाँच के बाद कंपनी याद रखेगी।</li>";
    const kept = document.getElementById("draft") ? document.getElementById("draft").value : "रात 3 बजे कुएँ से आवाज़ आई";
    panel.innerHTML =
      '<article class="card"><h2>हर कर्मचारी एक एजेंट</h2><p>Chairman से Document Controller तक हर सीट अपना काम करती है। कमज़ोर मसौदा वापस जाता है। जो गलती पकड़ी जाती है, कंपनी उसे अगली बार याद रखती है।</p>' +
      '<p class="why" id="provider-line">' + providerLine + "</p></article>" +
      '<article class="card"><h2>मसौदा जाँचो</h2><textarea id="draft" rows="6"></textarea><div class="row"><button type="button" class="copy" id="run-loop">जाँचो और सुधारो</button></div>' +
      (result ? '<p class="meta">नतीजा: ' + result.status + " · चक्कर " + result.rounds + '</p><pre>' + result.draft + "</pre><ul>" + result.problems.map(function (item) { return "<li>" + item + "</li>"; }).join("") + "</ul>" : "") +
      "</article>" +
      '<article class="card"><h2>कंपनी की सीख</h2><p class="why">चक्कर: ' + store.runs + '</p><ul>' + lessons + "</ul></article>";
    document.getElementById("draft").value = kept;
  }

  function refreshProvider() {
    fetch("http://127.0.0.1:8777/status").then(function (response) { return response.json(); }).then(function (status) {
      providerLine = status.ready
        ? "Provider चालू: " + status.provider + " · " + status.model + ". चाबी इस पेज पर नहीं है।"
        : "कोई API नहीं जुड़ा। सुधार अभी नियमों से होगा। किसी भी OpenAI-style API के लिए AI_PROVIDER, AI_API_KEY, और ज़रूरत हो तो AI_BASE_URL सेट करो।";
      const line = document.getElementById("provider-line");
      if (line) line.textContent = providerLine;
    }).catch(function () {
      providerLine = "Provider server बंद है। सुधार नियमों से होगा। ops/server.py चलाने पर कोई भी API जुड़ सकता है।";
      const line = document.getElementById("provider-line");
      if (line) line.textContent = providerLine;
    });
  }

  document.addEventListener("click", function (event) {
    if (event.target.id !== "run-loop") return;
    const draftBox = document.getElementById("draft");
    const original = draftBox.value;
    let checked = review(original);
    const firstProblems = checked.problems.slice();
    const store = load();

    function finish(draft, rounds, mode) {
      checked = review(draft);
      if (firstProblems.some(function (item) { return item.indexOf("हुक") !== -1; })) {
        remember(store, "hook-must-stay-open", "पहली पंक्ति में सवाल खुला रखो। डर पूरा मत बताओ।");
      }
      if (firstProblems.some(function (item) { return item.indexOf("फ़ॉलो") !== -1; })) {
        remember(store, "need-follow-card", "हर भाग के आखिर में फ़ॉलो और अगले भाग का समय लिखो।");
      }
      store.runs += 1;
      save(store);
      render({
        status: (checked.ok ? "तैयार" : "अभी अधूरा") + " · " + mode,
        rounds: rounds,
        draft: draft,
        problems: checked.ok ? ["सुधार के बाद जाँच पास।"] : checked.problems
      });
    }

    function rulesPass() {
      let draft = original;
      let rounds = 0;
      let current = review(draft);
      while (!current.ok && rounds < 3) {
        draft = correct(draft);
        current = review(draft);
        rounds += 1;
      }
      finish(draft, rounds, "rules");
    }

    if (checked.ok) {
      finish(original, 0, "review-only");
      return;
    }

    fetch("http://127.0.0.1:8777/rewrite", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ draft: original, problems: firstProblems, lessons: store.lessons })
    }).then(function (response) {
      if (!response.ok) throw new Error("provider unavailable");
      return response.json();
    }).then(function (payload) {
      let draft = payload.draft;
      let rounds = 1;
      let current = review(draft);
      while (!current.ok && rounds < 3) {
        draft = correct(draft);
        current = review(draft);
        rounds += 1;
      }
      finish(draft, rounds, payload.provider);
    }).catch(function () {
      rulesPass();
    });
    return;
  });

  window.TEESRA_LOOP = { render: render };
  render(null);
  refreshProvider();
})();
