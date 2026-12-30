(function () {
  const SCOPE_KEY = "teesra-scope";
  const scopes = [
    { id: "growth", label: "पेज ग्रोथ", detail: "प्रोफ़ाइल फ़ोटो, पिन, बायो, फ़ॉलो कार्ड", pm: "PM — पेज ग्रोथ" },
    { id: "well", label: "कुएँ की आवाज़", detail: "भाग 4 और भाग 5 पूरे करना", pm: "PM — कुएँ की आवाज़" },
    { id: "wellscript", label: "कुएँ का नया स्क्रिप्ट", detail: "भाग 1 से 3 के हिसाब से भाग 4 और 5 लिखना", pm: null },
    { id: "kothri", label: "बंद कोठरी", detail: "अगली 5 भागों वाली कहानी तैयार रखना", pm: "PM — बंद कोठरी" },
    { id: "nightly", label: "हर रात पोस्ट", detail: "रात 10 बजे भारत समय पर एक रील", pm: null },
    { id: "comments", label: "कमेंट डेस्क", detail: "पहले घंटे में हर कमेंट का जवाब", pm: null }
  ];

  const defaultScope = {
    growth: true,
    well: true,
    wellscript: true,
    kothri: true,
    nightly: true,
    comments: true
  };

  function loadScope() {
    try {
      return Object.assign({}, defaultScope, JSON.parse(localStorage.getItem(SCOPE_KEY) || "{}"));
    } catch (error) {
      return Object.assign({}, defaultScope);
    }
  }

  function activeScopes(scope) {
    return scopes.filter(function (item) { return scope[item.id]; });
  }

  function seriesCount(scope) {
    return ["well", "kothri"].filter(function (id) { return scope[id]; }).length;
  }

  function projectCount(scope) {
    return ["growth", "well", "kothri"].filter(function (id) { return scope[id]; }).length;
  }

  function staff(scope) {
    const series = Math.max(seriesCount(scope), scope.wellscript ? 1 : 0);
    const projects = projectCount(scope);
    const writers = Math.max(series, 0) + (scope.wellscript ? 1 : 0);
    const roles = [
      { seat: "Chairman", count: 1, reports: "मालिक", duty: "पेज की दिशा तय करना। बिना Chairman की मंज़ूरी के कोई रील बाहर नहीं जाती।", now: "आज की मंज़ूरी: प्रोफ़ाइल फ़ोटो, भाग 1 पिन, और कुएँ की अधूरी सीरीज़ पहले।" },
      { seat: "CEO", count: 1, reports: "Chairman", duty: "कंपनी का फ़ैसला। कौन सी कहानी चलेगी, और कौन सी रुकेगी।", now: "नई कहानी बंद कोठरी तब तक पोस्ट नहीं होगी, जब तक कुएँ की आवाज़ के 5 भाग पूरे न हों।" },
      { seat: "GM", count: 1, reports: "CEO", duty: "रोज़ का काम चलाना। PM, एडिटर, और डेस्क को जोड़ना।", now: "10 रात वाला प्लान चलाना, और हर रात का काम सही डेस्क तक पहुँचाना।" }
    ];

    activeScopes(scope).forEach(function (item) {
      if (!item.pm) return;
      roles.push({
        seat: item.pm,
        count: 1,
        reports: "GM",
        duty: "इस प्रोजेक्ट का मालिक। स्क्रिप्ट से पोस्ट तक एक ही ज़िम्मेदारी।",
        now: item.detail
      });
    });

    if (series > 0) {
      roles.push({ seat: "Story Editor", count: series, reports: "PM", duty: "कहानी की जाँच। हुक, डर, और आखिरी कार्ड। कमज़ोर भाग वापस भेजना।", now: series + " सीरीज़ की जाँच।" });
      roles.push({ seat: "Script Writer", count: Math.max(writers, 1), reports: "Story Editor", duty: "हिंदी स्क्रिप्ट लिखना। एक रात, एक भाग।", now: scope.wellscript ? "कुएँ की आवाज़ का भाग 4 और 5, भाग 1 से 3 सुनकर।" : "चालू सीरीज़ का अगला भाग।" });
      roles.push({ seat: "Voice", count: series > 1 && scope.nightly ? 2 : 1, reports: "PM", duty: "धीमी हिंदी आवाज़ में रिकॉर्डिंग।", now: "टेलीप्रॉम्प्टर पर अगला भाग पढ़ना।" });
      roles.push({ seat: "Thumbnail", count: 1, reports: "PM", duty: "वही थंबनेल शैली: रात 3 बजे, कहानी का नाम, भाग नंबर।", now: "अगली रील का कवर।" });
    }

    if (scope.nightly) {
      roles.push({ seat: "Posting", count: 1, reports: "GM", duty: "रील, कैप्शन, हैशटैग, और स्टोरी शेयर।", now: "रात 10 बजे भारत समय, दुबई में रात 8:30 बजे।" });
    }
    if (scope.comments) {
      roles.push({ seat: "Comments", count: scope.nightly ? 2 : 1, reports: "GM", duty: "कमेंट का हिंदी जवाब, और अगले भाग का समय बताना।", now: "पोस्ट के पहले घंटे में हर कमेंट।" });
    }

    roles.push({
      seat: "Coordinator",
      count: Math.max(1, Math.ceil(Math.max(projects, 1) / 2)),
      reports: "GM",
      duty: "PM और डेस्क के बीच काम पहुँचाना। कौन सा भाग अटका है, यह बताना।",
      now: projects ? projects + " चालू प्रोजेक्ट।" : "अभी कोई प्रोजेक्ट चालू नहीं।"
    });
    roles.push({
      seat: "Document Controller",
      count: series > 2 ? 2 : 1,
      reports: "GM",
      duty: "स्क्रिप्ट, कैप्शन, हैशटैग, और पोस्ट लॉग का एक सही वर्शन रखना।",
      now: "भाग नंबर और कैप्शन मिलाकर रखना, ताकि पुरानी रील दोबारा न चढ़े।"
    });

    return roles;
  }

  function headcount(roles) {
    return roles.reduce(function (sum, role) { return sum + role.count; }, 0);
  }

  function render() {
    const panel = document.getElementById("company");
    if (!panel) return;
    const scope = loadScope();
    const roles = staff(scope);
    const pmCount = roles.filter(function (role) { return role.seat.indexOf("PM —") === 0; }).length;

    const scopeHtml = scopes.map(function (item) {
      return '<label class="fix"><input type="checkbox" data-scope="' + item.id + '" ' + (scope[item.id] ? "checked" : "") + ' /><span><strong>' + item.label + '</strong><span class="why">' + item.detail + "</span></span></label>";
    }).join("");

    const roster = roles.map(function (role) {
      return '<article class="role"><div class="role-top"><strong>' + role.seat + '</strong><span>' + role.count + '</span></div><p class="meta">रिपोर्ट: ' + role.reports + "</p><p>" + role.duty + '</p><p class="why">अभी: ' + role.now + "</p></article>";
    }).join("");

    const chain = roles.map(function (role) {
      if (role.seat.indexOf("PM —") === 0) return null;
      return role.count > 1 ? role.seat + " ×" + role.count : role.seat;
    }).filter(Boolean);
    if (pmCount) chain.splice(3, 0, pmCount + " PM");

    panel.innerHTML =
      '<article class="card"><h2>तीसरा पहर कंपनी</h2><p class="why">हर सीट एक एजेंट है। एक Chairman, एक CEO, एक GM। बाकी सीटें काम के हिसाब से बढ़ती और घटती हैं। कमज़ोर काम वापस जाता है, और सीखी बात अगली बार याद रहती है।</p>' +
      '<div class="stats"><div class="stat"><b>1</b><span>Chairman</span></div><div class="stat"><b>' + pmCount + '</b><span>PM</span></div><div class="stat"><b>' + headcount(roles) + '</b><span>कुल सीटें</span></div></div>' +
      '<p class="chain">' + chain.join(" → ") + "</p></article>" +
      '<article class="card"><h2>काम का दायरा</h2><p class="why">जो काम चालू है, उसे चुनो। PM और बाकी सीटें उसी हिसाब से बनेंगी।</p>' + scopeHtml + "</article>" +
      '<article class="card"><h2>आज की सीटें</h2><div class="roster">' + roster + "</div></article>" +
      '<article class="card"><h2>मंज़ूरी का रास्ता</h2><ol><li>Script Writer भाग लिखता है।</li><li>Story Editor हुक और अंत जाँचता है।</li><li>Document Controller सही वर्शन रखता है।</li><li>Voice और Thumbnail बनाते हैं।</li><li>PM भाग को तैयार बताता है।</li><li>GM रात का स्लॉट देता है।</li><li>CEO कहानी का क्रम देखता है।</li><li>Chairman हाँ कहे, तब Posting रील डालता है।</li><li>Comments पहले घंटे में जवाब देते हैं।</li></ol></article>';
  }

  document.addEventListener("change", function (event) {
    const box = event.target.closest("[data-scope]");
    if (!box) return;
    const scope = loadScope();
    scope[box.dataset.scope] = box.checked;
    localStorage.setItem(SCOPE_KEY, JSON.stringify(scope));
    render();
  });

  window.TEESRA_COMPANY = { render: render, staff: staff, loadScope: loadScope };
  render();
})();
