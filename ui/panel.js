(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const labels = {
    local: ['Runs offline', 'ऑफ़लाइन चलता है'],
    title: ['Check PHP compatibility', 'PHP होस्टिंग जाँचें'],
    description: ['Compare your Composer requirements with the PHP setup on your host.', 'देखें कि आपके होस्ट पर ऐप के लिए सही PHP वर्ज़न और एक्सटेंशन हैं या नहीं।'],
    demo: ['Load example', 'उदाहरण देखें'],
    new: ['New check', 'नई जाँच'],
    project: ['Project file', 'प्रोजेक्ट फ़ाइल'],
    sample: ['Example', 'उदाहरण'],
    choose: ['Choose or drop a file', 'फ़ाइल चुनें'],
    replace: ['Select a different file', 'दूसरी फ़ाइल चुनें'],
    paste: ['Paste JSON instead', 'या JSON पेस्ट करें'],
    apply: ['Use this JSON', 'JSON इस्तेमाल करें'],
    dev: ['Include development packages', 'डेवलपमेंट पैकेज भी जाँचें'],
    host: ['Hosting setup', 'होस्टिंग की जानकारी'],
    php: ['PHP version', 'PHP वर्ज़न'],
    ext: ['Enabled extensions', 'चालू एक्सटेंशन'],
    format: ['Separate names with commas or spaces. You can also paste php -m output.', 'नाम कॉमा या स्पेस से अलग करें। php -m का आउटपुट भी पेस्ट कर सकते हैं।'],
    hostingHelp: ['Where do I find these?', 'ये जानकारी कहाँ मिलेगी?'],
    hostingTip: ['Check the site’s PHP settings in your hosting panel. Use the active PHP version and its full module list. If you only know the major and minor version, enter e.g. 8.3. A versioned extension can be entered as redis=6.1.0. Keep passwords, .env files and phpinfo output out of this page.', 'होस्टिंग पैनल में अपनी साइट की PHP सेटिंग्स खोलें। चालू PHP का वर्ज़न और सभी चालू मॉड्यूल के नाम लिखें। सिर्फ़ 8.3 पता है तो वही लिखें। एक्सटेंशन का वर्ज़न देने के लिए redis=6.1.0 लिखें। पासवर्ड, .env या phpinfo यहाँ न डालें।'],
    run: ['Check compatibility', 'जाँच करें'],
    report: ['Compatibility report', 'जाँच की रिपोर्ट'],
    export: ['Save report', 'रिपोर्ट सेव करें'],
    empty: ['Your report will appear here', 'रिपोर्ट यहाँ दिखेगी'],
    start: ['Choose a Composer file, enter the PHP details from your hosting panel, then run the check.', 'Composer फ़ाइल चुनें, होस्टिंग की जानकारी भरें और जाँच करें।'],
    dirty: ['Your inputs changed. Run the check to see updated results.', 'जानकारी बदली है। नई रिपोर्ट के लिए दोबारा जाँच करें।'],
    attention: ['To check', 'ध्यान दें'],
    passes: ['Matched', 'सही'],
    all: ['All', 'सभी'],
    more: ['Show more', 'और देखें'],
    note: ['This check uses the supplied profile. Confirm the final setup on the target server.', 'यह जाँच आपकी दी गई जानकारी पर आधारित है। सर्वर पर सेटअप की पुष्टि कर लें।'],
    privacy: ['No uploads. Your project files stay on this device.', 'फ़ाइलें आपके डिवाइस पर रहती हैं। कुछ भी अपलोड नहीं होता।'],
    direct: ['Only direct requirements are visible. Use composer.lock to include dependencies.', 'सिर्फ़ ऐप की अपनी ज़रूरतें दिख रही हैं। बाकी पैकेज जाँचने के लिए composer.lock चुनें।'],
    production: ['Production', 'प्रोडक्शन'],
    development: ['With dev packages', 'डेव पैकेज सहित'],
    exampleLabel: ['Example', 'उदाहरण'],
    checkLabel: ['checks matched', 'जाँच सही'],
    fix: ['Fix', 'बदलें'],
    pass: ['Matched', 'सही'],
    review: ['Review', 'पुष्टि करें'],
    noRules: ['No platform rules found', 'PHP की कोई शर्त नहीं मिली'],
    noRulesInfo: ['Check the project documentation for runtime requirements.', 'प्रोजेक्ट के दस्तावेज़ में PHP की ज़रूरतें देखें।'],
    good: ['All listed checks match', 'सभी जाँच सही हैं'],
    open: ['Review required', 'पुष्टि करनी है'],
    change: ['change needed', 'बदलाव ज़रूरी'],
    changes: ['changes needed', 'बदलाव ज़रूरी'],
    reviewMore: ['to review', 'की पुष्टि करें'],
    root: ['Your project', 'आपके प्रोजेक्ट'],
    rootDev: ['Your project (dev)', 'आपके प्रोजेक्ट (डेव)'],
    show: ['View requirements', 'शर्तें देखें'],
    requires: ['requires', 'के लिए चाहिए'],
    excludes: ['excludes', 'के साथ मेल नहीं खाता'],
    match: ['The supplied profile meets this rule.', 'दी गई जानकारी इस शर्त से मेल खाती है।'],
    missing: ['Missing from your list. Check whether this extension is enabled for the site’s PHP version.', 'सूची में नहीं मिला। देखें कि यह एक्सटेंशन साइट के PHP वर्ज़न में चालू है या नहीं।'],
    mismatch: ['Choose a version that meets all listed rules.', 'ऐसा वर्ज़न चुनें जो नीचे दी गई सभी शर्तें पूरी करे।'],
    conflict: ['A package explicitly excludes this setup. Review its allowed versions.', 'एक पैकेज में इस सेटअप की मनाही है। उसके लिए सही वर्ज़न जाँचें।'],
    platform: ['This platform dependency needs a manual check with Composer.', 'इस शर्त की पुष्टि Composer से करें।'],
    inventory: ['Add your enabled extensions to check this requirement.', 'जाँच के लिए चालू एक्सटेंशन के नाम लिखें।'],
    version: ['Add the extension version, for example redis=6.1.0.', 'एक्सटेंशन का वर्ज़न भी लिखें, जैसे redis=6.1.0।'],
    patch: ['Enter the exact patch version to resolve this constraint.', 'सही नतीजे के लिए पूरा वर्ज़न लिखें, जैसे 8.3.12।'],
    syntax: ['This version rule needs verification with Composer.', 'इस वर्ज़न की शर्त को Composer से जाँचें।'],
    provider: ['A package provides or replaces this dependency. Verify it with Composer.', 'एक पैकेज इसका विकल्प देता है। Composer से पुष्टि करें।'],
    errFile: ['Choose a Composer file or paste JSON first.', 'पहले Composer फ़ाइल चुनें या JSON पेस्ट करें।'],
    errManifest: ['Use a valid composer.json or composer.lock file.', 'सही composer.json या composer.lock फ़ाइल दें।'],
    errSize: ['Choose a file no larger than 8 MiB.', '8 MiB तक की फ़ाइल चुनें।'],
    errPhp: ['Enter a PHP version such as 8.3 or 8.3.12.', 'PHP का वर्ज़न लिखें, जैसे 8.3 या 8.3.12।'],
    errExtensions: ['Use extension names or name=version, without duplicates with different versions.', 'एक्सटेंशन के नाम या नाम=वर्ज़न लिखें। एक नाम के अलग वर्ज़न न दें।'],
    invalid: ['The check could not finish. Check your inputs.', 'जाँच पूरी नहीं हुई। दी गई जानकारी दोबारा देखें।']
  };
  let lang = 0, manifest = null, isSample = false, report = null, error = '';
  let scope = 'attention', limit = 30, revision = 0, source = '', editing = false;
  const t = key => labels[key][lang];
  function element(tag, text, cls) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  const ownerName = name => name === 'root' ? t('root') : name === 'root-dev' ? t('rootDev') : name;

  function renderItem(item) {
    const row = element('article', undefined, 'row ' + item.status);
    const marker = element('span', { pass: '✓', fix: '!', review: '?' }[item.status], 'marker');
    marker.setAttribute('aria-hidden', 'true');
    const entry = element('div', undefined, 'entry');
    const title = element('div', undefined, 'rowTitle');
    title.append(element('strong', item.name === 'php' ? 'PHP ' + item.actual :
      item.name + (item.actual ? ' ' + item.actual : '')), element('span', t(item.status), 'badge'));
    entry.append(title);
    if (item.status !== 'pass') {
      const req = item.requirements.find(r => r.status === item.status);
      const why = element('p');
      if (['mismatch', 'conflict', 'missing'].includes(req.reason)) {
        why.append(ownerName(req.owner) + ' ' + t(req.type === 'conflict' ? 'excludes' : 'requires') + ' ',
          element('code', (item.name === 'php' ? 'PHP' : item.name) + (req.rule === '*' ? '' : ' ' + req.rule)), lang ? '। ' : '. ');
      }
      why.append(t(req.reason));
      if (req.reason === 'provider') why.append(' ' + item.providedBy.slice(0, 10).join(', '));
      entry.append(why);
    }
    const details = element('details');
    details.append(element('summary', t('show') + ' (' + item.requirements.length + ')'));
    details.addEventListener('toggle', () => {
      if (!details.open || details.childElementCount > 1) return;
      const list = element('div', undefined, 'evidence');
      for (const r of item.requirements) {
        const p = element('p');
        p.append(element('strong', t(r.status)), ' · ' + ownerName(r.owner) + ' ' +
          t(r.type === 'conflict' ? 'excludes' : 'requires') + ' ', element('code', r.rule));
        if (r.status === 'review') p.append(' · ' + t(r.reason));
        list.append(p);
      }
      details.append(list);
    });
    entry.append(details);
    row.append(marker, entry);
    return row;
  }

  function renderRows() {
    const { items, counts } = report;
    const tabs = { attention: counts.fix + counts.review, passes: counts.pass, all: items.length };
    for (const [id, n] of Object.entries(tabs)) {
      $(id).replaceChildren(t(id), element('span', n));
      $(id).setAttribute('aria-pressed', String(id === scope));
      $(id).disabled = n === 0;
    }
    const showing = items.filter(item => scope === 'all' || (scope === 'passes') === (item.status === 'pass'));
    $('rows').replaceChildren(...showing.slice(0, limit).map(renderItem));
    if (!items.length) $('rows').append(element('p', t('noRulesInfo'), 'hint'));
    $('more').hidden = limit >= showing.length;
  }

  function render() {
    document.documentElement.lang = lang ? 'hi' : 'en';
    $('language').textContent = lang ? 'English' : 'हिन्दी';
    $('language').lang = lang ? 'en' : 'hi';
    document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
    $('fileName').textContent = manifest ? source : t('choose');
    $('fileHelp').textContent = manifest ? t('replace') : 'composer.json / composer.lock';
    $('fileIcon').setAttribute('href', manifest ? '#doc' : '#upload');
    $('sample').hidden = !isSample;
    $('error').hidden = !error;
    $('error').textContent = error ? t(error) : '';
    $('empty').hidden = !!report;
    $('emptyHint').textContent = t(editing ? 'dirty' : 'start');
    $('results').hidden = !report;
    $('save').disabled = !report;
    if (!report) {
      $('rows').replaceChildren();
      $('score').textContent = $('headline').textContent = $('scope').textContent = '';
      return;
    }
    const { counts, items, dev } = report;
    const total = items.length;
    $('score').textContent = counts.pass + '/' + total;
    $('arc').setAttribute('stroke-dasharray', (total ? counts.pass / total * 100 : 0) + ' 100');
    $('headline').textContent = !total ? t('noRules') : counts.fix ?
      counts.fix + ' ' + t(counts.fix === 1 ? 'change' : 'changes') : t(counts.review ? 'open' : 'good');
    const parts = [t(dev ? 'development' : 'production'), counts.pass + '/' + total + ' ' + t('checkLabel')];
    if (counts.review) parts.push(counts.review + ' ' + t('reviewMore'));
    if (isSample) parts.unshift(t('exampleLabel'));
    $('scope').textContent = parts.join(' · ');
    $('notice').hidden = report.source !== 'composer.json';
    $('notice').textContent = t('direct');
    renderRows();
  }

  function resetHost() {
    $('php').value = '';
    $('extensions').value = '';
    $('dev').checked = false;
  }

  function invalidate(code = '') {
    report = null;
    error = code;
    render();
  }

  function run(scroll) {
    if (!manifest) {
      invalidate('errFile');
      return;
    }
    try {
      report = HostFit.check(manifest, { php: $('php').value.trim(), extensions: $('extensions').value },
        { dev: $('dev').checked });
      error = '';
      editing = false;
      scope = report.counts.fix || report.counts.review ? 'attention' : 'all';
      limit = 30;
      render();
      if (scroll && matchMedia('(max-width:760px)').matches) {
        $('reportTitle').tabIndex = -1;
        $('reportTitle').focus({ preventScroll: true });
        document.querySelector('.report').scrollIntoView({ block: 'start' });
      }
    } catch (err) {
      const messages = { php: 'errPhp', manifest: 'errManifest', extensions: 'errExtensions', duplicate: 'errExtensions' };
      invalidate(messages[err.message] || 'invalid');
    }
  }

  function newCheck(sample) {
    revision++;
    isSample = sample;
    editing = false;
    manifest = sample ? demoData[0] : null;
    source = sample ? 'composer.lock' : '';
    $('manifest').value = '';
    $('pasteSection').open = false;
    resetHost();
    if (sample) {
      $('php').value = demoData[1].php;
      $('extensions').value = demoData[1].extensions.join(', ');
      run(false);
    } else {
      invalidate();
      $('pick').focus();
    }
  }

  function beginChange() {
    revision++;
    if (isSample) resetHost();
    isSample = false;
    editing = false;
    source = '';
    manifest = null;
    invalidate();
  }

  function accept(text) {
    if (new Blob([text]).size > HostFit.MAX_BYTES) return invalidate('errSize');
    try {
      const parsed = JSON.parse(text.replace(/^\uFEFF/, ''));
      source = HostFit.check(parsed, { php: '8.3' }, { dev: $('dev').checked }).source;
      manifest = parsed;
      $('pasteSection').open = false;
      $('manifest').value = '';
      if ($('php').value) run(false);
      else {
        render();
        $('php').focus();
      }
    } catch {
      invalidate('errManifest');
    }
  }

  async function loadFile(file) {
    if (!file) return;
    beginChange();
    const current = revision;
    $('manifest').value = '';
    if (file.size > HostFit.MAX_BYTES) return invalidate('errSize');
    try {
      const text = await file.text();
      if (current === revision) accept(text);
    } catch {
      if (current === revision) invalidate('errManifest');
    }
  }

  $('pick').onclick = () => $('file').click();
  $('file').onchange = () => {
    loadFile($('file').files[0]);
    $('file').value = '';
  };
  $('pick').ondragover = event => { event.preventDefault(); $('pick').classList.add('drag'); };
  $('pick').ondragleave = () => $('pick').classList.remove('drag');
  $('pick').ondrop = event => {
    event.preventDefault();
    $('pick').classList.remove('drag');
    loadFile(event.dataTransfer.files[0]);
  };
  $('manifest').oninput = beginChange;
  $('apply').onclick = () => { beginChange(); accept($('manifest').value); };
  $('demo').onclick = () => newCheck(true);
  $('clear').onclick = () => newCheck(false);
  $('run').onclick = () => run(true);
  $('language').onclick = () => { lang = 1 - lang; render(); };
  $('dev').onchange = () => {
    if (manifest && $('php').value) run(false);
    else invalidate();
  };
  for (const id of ['php', 'extensions']) {
    $(id).oninput = () => { editing = !!manifest; invalidate(); };
  }
  $('php').onkeydown = event => { if (event.key === 'Enter') run(true); };
  for (const id of ['attention', 'passes', 'all']) {
    $(id).onclick = () => { scope = id; limit = 30; renderRows(); };
  }
  $('more').onclick = () => { limit += 30; renderRows(); };
  $('save').onclick = () => {
    if (!report) return;
    const body = (isSample ? 'DEMO ONLY\n' : '') + HostFit.summary(report) + '\n';
    const url = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }));
    const link = element('a');
    link.href = url;
    link.download = 'hostfit-report' + (isSample ? '-example' : '') + '.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  newCheck(true);
})();
