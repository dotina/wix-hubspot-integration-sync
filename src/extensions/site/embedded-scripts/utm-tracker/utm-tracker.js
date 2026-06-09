(function () {
  function getCookie(name) {
    var match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : null;
  }

  function setCookie(name, value, maxAge) {
    document.cookie = name + '=' + encodeURIComponent(value) + ';max-age=' + maxAge + ';path=/;SameSite=Lax';
  }

  function ensureSessionId() {
    var sid = getCookie('_wix_hs_session');
    if (!sid) {
      sid = 'sess_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
      setCookie('_wix_hs_session', sid, 2592000);
    }
    return sid;
  }

  var params = new URLSearchParams(location.search);
  var utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  var payload = { sessionId: ensureSessionId() };

  var utmMap = {
    utm_source: 'utmSource',
    utm_medium: 'utmMedium',
    utm_campaign: 'utmCampaign',
    utm_term: 'utmTerm',
    utm_content: 'utmContent',
  };

  utmKeys.forEach(function (k) {
    var v = params.get(k);
    if (v) {
      setCookie('_wix_hs_' + k, v, 2592000);
      payload[utmMap[k]] = v;
    } else {
      var cookieVal = getCookie('_wix_hs_' + k);
      if (cookieVal) payload[utmMap[k]] = cookieVal;
    }
  });

  payload.pageUrl = location.href;
  payload.referrer = document.referrer || '';
  setCookie('_wix_hs_page_url', location.href, 2592000);
  setCookie('_wix_hs_referrer', document.referrer || '', 2592000);

  var apiBase = document.currentScript && document.currentScript.getAttribute('data-api-base');
  if (apiBase) {
    fetch(apiBase + '/api/utm/capture', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: payload.sessionId,
        utmSource: payload.utmSource,
        utmMedium: payload.utmMedium,
        utmCampaign: payload.utmCampaign,
        utmTerm: payload.utmTerm,
        utmContent: payload.utmContent,
        pageUrl: payload.pageUrl,
        referrer: payload.referrer,
      }),
      keepalive: true,
    }).catch(function () {});
  }
})();
