(function () {
  const data = window.TEESRA;
  const toast = document.getElementById("toast");
  const saved = JSON.parse(localStorage.getItem("teesra-fixes") || "{}");

  function copy(text) {
    navigator.clipboard.writeText(text).then(function () {
      toast.hidden = false;
      clearTimeout(copy.timer);
      copy.timer = setTimeout(function () { toast.hidden = true; }, 1400);
    }).catch(function () {
      toast.hidden = false;
      toast.textContent = "कॉपी नहीं हुआ, टेक्स्ट चुनकर कॉपी करो";
      setTimeout(function () { toast.hidden = true; toast.textContent = "कॉपी हो गया"; }, 1800);
    });
  }

  function btn(label, text, klass) {
    return '<button type="button" class="' + (klass || "copy") + '" data-copy="' + encodeURIComponent(text) + '">' + label + "</button>";
  }

  document.querySelector(".tabs").addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button) return;
    document.querySelectorAll(".tabs button").forEach(function (el) { el.classList.toggle("on", el === button); });
    document.querySelectorAll(".panel").forEach(function (panel) {
      panel.classList.toggle("on", panel.id === button.dataset.tab);
    });
    window.scrollTo(0, 0);
  });

  document.body.addEventListener("click", function (event) {
    const copyBtn = event.target.closest("[data-copy]");
    if (copyBtn) copy(decodeURIComponent(copyBtn.getAttribute("data-copy")));
    const readBtn = event.target.closest("[data-read]");
    if (readBtn) openPrompter(decodeURIComponent(readBtn.getAttribute("data-read")));
  });

  const snap = data.snapshot;
  const reelRows = snap.reels.map(function (reel) {
    return '<div class="reel"><div><strong>' + reel.title + '</strong><div class="meta">' + reel.part + '</div></div><div class="views">' + reel.views.toLocaleString("en-IN") + " व्यू</div></div>";
  }).join("");

  const fixes = data.fixes.map(function (fix) {
    const checked = saved[fix.id] ? "checked" : "";
    return '<label class="fix' + (saved[fix.id] ? " done" : "") + '"><input type="checkbox" data-fix="' + fix.id + '" ' + checked + ' /><span><strong>' + fix.title + '</strong><span class="why">' + fix.why + "</span></span></label>";
  }).join("");

  document.getElementById("aaj").innerHTML =
    '<article class="card"><h2>पेज अभी कहाँ है</h2><p class="note">' + snap.taken + "</p>" +
    '<div class="stats"><div class="stat"><b>' + snap.followers + '</b><span>फ़ॉलोअर्स</span></div><div class="stat"><b>' + snap.posts + '</b><span>पोस्ट</span></div><div class="stat"><b>' + snap.dashboardViews30d + '</b><span>30 दिन में डैशबोर्ड व्यू</span></div></div>' +
    '<p class="why">भाग 1 पर 1,381 व्यू आए। भाग 2 पर 210 और भाग 3 पर 188। लोग कहानी देख रहे हैं, पेज पर रुक नहीं रहे। आज का काम फ़ॉलो की वजह बनाना है।</p></article>' +
    '<article class="card"><h2>रील्स</h2>' + reelRows + "</article>" +
    '<article class="card"><h2>आज रात की सूची</h2>' + fixes + "</article>" +
    '<article class="card"><h2>प्रोफ़ाइल फ़ोटो</h2><p class="why">छोटा निशान फ़ोन पर साफ़ दिखे, इसलिए चेहरा नहीं, कुआँ और ३।</p><img class="icon-preview" src="icon.svg" alt="तीसरा पहर प्रोफ़ाइल निशान" /><div class="row"><a class="copy" href="icon.svg" download="teesra-pehar-profile.svg">निशान डाउनलोड</a></div></article>' +
    '<article class="card"><h2>नया बायो</h2><p class="meta">अभी</p><pre>' + data.bio.currentBio + "</pre><p class=\"meta\">यह लगाओ</p><pre id=\"bio-next\">" + data.bio.nextBio + "</pre><div class=\"row\">" + btn("बायो कॉपी", data.bio.nextBio) + "</div></article>" +
    '<article class="card"><h2>कमेंट के जवाब</h2>' + data.replies.map(function (line) {
      return "<pre>" + line + "</pre><div class=\"row\">" + btn("कॉपी", line) + "</div>";
    }).join("") + "</article>";

  document.getElementById("aaj").addEventListener("change", function (event) {
    const box = event.target.closest("[data-fix]");
    if (!box) return;
    saved[box.dataset.fix] = box.checked;
    localStorage.setItem("teesra-fixes", JSON.stringify(saved));
    box.closest(".fix").classList.toggle("done", box.checked);
  });

  document.getElementById("series").innerHTML =
    '<article class="card"><h2>कुएँ की आवाज़ अधूरी है</h2>' +
    "<p>बायो कहता है हर कहानी 5 भागों में। ग्रिड पर भाग 1, 2 और 3 हैं। भाग 4 और भाग 5 बाकी हैं। जब तक यह सीरीज़ पूरी नहीं होती, नई कहानी शुरू मत करो। जो लोग भाग 3 तक आए, वे अगला भाग ढूँढेंगे।</p>" +
    '<p class="why">' + data.series.note + "</p></article>" +
    '<article class="card"><h2>भाग 4 का कैप्शन</h2><p class="why">कहानी का स्क्रिप्ट अपने भाग 3 के आखिरी सीन से जोड़ो। यह कैप्शन तब तक चलेगा जब तक कहानी कुएँ और आवाज़ पर टिकी है।</p><pre>' + data.captions.part4 + "</pre><div class=\"row\">" + btn("कैप्शन कॉपी", data.captions.part4) + "</div></article>" +
    '<article class="card"><h2>भाग 5 का कैप्शन</h2><pre>' + data.captions.part5 + "</pre><div class=\"row\">" + btn("कैप्शन कॉपी", data.captions.part5) + "</div></article>" +
    '<article class="card"><h2>पिन कमेंट, भाग 1 पर</h2><pre>' + data.captions.pinned + "</pre><div class=\"row\">" + btn("पिन कमेंट कॉपी", data.captions.pinned) + "</div></article>" +
    '<article class="card"><h2>भाग 4 और 5 डालते समय</h2><ul><li>वही थंबनेल रखो: रात 3 बजे, कुएँ की आवाज़, और भाग नंबर।</li><li>पहले 2 सेकंड में पिछली कड़ी की आखिरी बात दोहराओ।</li><li>आखिरी कार्ड पर लिखो कि अगला भाग कब आएगा, या कहानी खत्म हो गई।</li><li>पोस्ट के बाद स्टोरी में भाग 1 का लिंक लगाओ।</li><li>रात 10 बजे भारत समय पर डालो। दुबई में यह रात 8:30 बजे है।</li></ul></article>';

  let current = 0;
  function renderPart() {
    const part = data.series.parts[current];
    const nav = data.series.parts.map(function (item, index) {
      return '<button type="button" data-part="' + index + '" class="' + (index === current ? "on" : "") + '">भाग ' + item.part + "</button>";
    }).join("");
    document.getElementById("next").innerHTML =
      '<article class="card"><h2>' + data.series.title + '</h2><p class="why">कुएँ वाली सीरीज़ खत्म होने के बाद यह 5 भाग डालना। हर भाग अलग रात।</p><div class="part-nav">' + nav + "</div></article>" +
      '<article class="card"><p class="meta">भाग ' + part.part + " · " + part.seconds + "</p><h3>" + part.hook + "</h3>" +
      '<p class="meta">बोलकर पढ़ने का स्क्रिप्ट</p><div class="script">' + part.voice + "</div>" +
      '<div class="row">' + btn("स्क्रिप्ट कॉपी", part.voice) + '<button type="button" class="ghost" data-read="' + encodeURIComponent(part.voice) + '">टेलीप्रॉम्प्टर</button></div>' +
      "<p class=\"meta\">शॉट</p><ul>" + part.shots.map(function (shot) { return "<li>" + shot + "</li>"; }).join("") + "</ul>" +
      '<p class="meta">आखिरी कार्ड</p><pre>' + part.endCard + "</pre>" +
      '<p class="meta">कैप्शन</p><pre>' + part.caption + "</pre><div class=\"row\">" + btn("कैप्शन कॉपी", part.caption) + "</div>" +
      '<p class="meta">कमेंट सवाल</p><pre>' + part.comment + "</pre></article>";
  }
  renderPart();
  document.getElementById("next").addEventListener("click", function (event) {
    const button = event.target.closest("[data-part]");
    if (!button) return;
    current = Number(button.dataset.part);
    renderPart();
  });

  document.getElementById("plan").innerHTML =
    '<article class="card"><h2>अगली 10 रातें</h2><p class="why">एक रात, एक काम। सीरीज़ के बीच नई कहानी मत घुसाना।</p>' +
    data.calendar.map(function (item) {
      return '<div class="night"><b>' + item.night + "</b><span>" + item.task + "</span></div>";
    }).join("") + "</article>" +
    '<article class="card"><h2>हैशटैग, बारी-बारी</h2>' + data.hashtags.map(function (set) {
      return "<pre>" + set + "</pre><div class=\"row\">" + btn("कॉपी", set) + "</div>";
    }).join("") + "</article>" +
    '<article class="card"><h2>जो नहीं करना</h2><ul><li>फ़ॉलो करके अनफ़ॉलो मत करो।</li><li>एक ही रील बार-बार मत डालो। 6 व्यू वाली रील अगर डुप्लिकेट है, तो आर्काइव करो।</li><li>भाग 4 से पहले नई कहानी मत शुरू करो।</li><li>डरावनी आवाज़ के ऊपर तेज़ गाना मत लगाओ।</li></ul></article>';

  const prompter = document.getElementById("prompter");
  const prompterText = document.getElementById("prompter-text");
  const toggle = document.getElementById("prompter-toggle");
  let rolling = false;
  let frame = 0;
  let last = 0;
  let scrollPos = 0;

  function openPrompter(text) {
    prompterText.textContent = text;
    prompter.hidden = false;
    scrollPos = 0;
    prompter.scrollTop = 0;
    rolling = true;
    toggle.textContent = "रोको";
    last = 0;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(step);
  }

  function step(time) {
    if (!rolling) return;
    if (!last) last = time;
    const speed = Number(document.getElementById("prompter-speed").value);
    scrollPos += ((time - last) / 1000) * speed;
    prompter.scrollTop = scrollPos;
    last = time;
    frame = requestAnimationFrame(step);
  }

  toggle.addEventListener("click", function () {
    rolling = !rolling;
    toggle.textContent = rolling ? "रोको" : "चलाओ";
    if (rolling) {
      last = 0;
      scrollPos = prompter.scrollTop;
      frame = requestAnimationFrame(step);
    }
  });
  document.getElementById("prompter-close").addEventListener("click", function () {
    rolling = false;
    prompter.hidden = true;
    cancelAnimationFrame(frame);
  });
})();
