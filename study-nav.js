/* 交互式学习馆 · 全站统一移动端/桌面端悬浮返回导航（Shadow DOM 样式隔离） */
(function () {
  'use strict';
  if (window.__STUDY_NAV_MOUNTED__) return;
  var p = location.pathname || '/';
  if (p === '/' || p === '/index.html') return;
  window.__STUDY_NAV_MOUNTED__ = true;

  var STORAGE_KEY = 'study-nav-state-v1';
  var REPO_MAP = {
    'tongbian-gushiwen': 'https://github.com/citypaul716/tongbian-gushiwen',
    'periodic-table': 'https://github.com/citypaul716/periodic-table',
    'battles-timeline': 'https://github.com/citypaul716/battles-timeline',
    'china-atlas': 'https://github.com/citypaul716/citypaul716.github.io/tree/main/china-atlas',
    'english-vocab': 'https://github.com/citypaul716/english-vocab',
    'egame': 'https://github.com/yhqpop/egame'
  };

  function getRepoUrl() {
    var seg = (location.pathname || '/').replace(/^\/+/, '').split('/')[0];
    if (!seg) return '';
    return REPO_MAP[seg] || ('https://github.com/citypaul716/' + encodeURIComponent(seg));
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (e) {}
  }

  function goBack() {
    try {
      var ref = document.referrer || '';
      var sameOriginRef = ref && ref.indexOf(location.origin) === 0;
      if (window.history.length > 1 && sameOriginRef) {
        window.history.back();
        return;
      }
    } catch (e) {}
    location.href = '/';
  }

  function goHome() {
    location.href = '/';
  }

  function mount() {
    if (!document.body) return;
    var saved = loadState();
    var collapsed = !!saved.collapsed;

    var host = document.createElement('div');
    host.id = 'study-nav-host';
    host.style.cssText = 'position:fixed;z-index:2147483000;pointer-events:none;left:0;top:0;width:0;height:0;';
    document.body.appendChild(host);

    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;

    var style = document.createElement('style');
    style.textContent = [
      ':host{all:initial;}',
      '.nav{position:fixed;left:max(10px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));',
      'display:inline-flex;align-items:center;gap:2px;padding:4px;border-radius:999px;',
      'background:rgba(30,34,34,.86);color:#eee6d6;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);',
      'box-shadow:0 6px 20px rgba(25,22,18,.32),0 0 0 1px rgba(234,226,208,.2);',
      'font-family:"Songti SC","Noto Serif SC","STSong",-apple-system,BlinkMacSystemFont,"PingFang SC",serif;',
      'font-size:13px;line-height:1;user-select:none;-webkit-user-select:none;pointer-events:auto;',
      'touch-action:none;transition:opacity .2s ease;}',
      '.nav.collapsed{padding:3px;opacity:.78;}',
      '.nav.collapsed:hover,.nav.collapsed:active{opacity:1;}',
      'button{appearance:none;border:none;background:transparent;color:inherit;cursor:pointer;',
      'display:inline-flex;align-items:center;justify-content:center;gap:4px;',
      'height:32px;padding:0 10px;border-radius:999px;font-size:13px;font-weight:500;',
      '-webkit-tap-highlight-color:transparent;white-space:nowrap;}',
      'button:active{background:rgba(255,255,255,.18);}',
      '@media (hover:hover){button:hover{background:rgba(255,255,255,.14);}}',
      '.sep{width:1px;height:14px;background:rgba(255,255,255,.22);margin:0 1px;}',
      '.toggle{width:28px;padding:0;opacity:.75;font-size:14px;}',
      '.expand{width:34px;height:34px;padding:0;font-size:15px;}',
      '@media(max-width:650px){',
      '.nav{left:max(8px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));',
      'padding:2px;gap:0;background:rgba(28,45,43,.62);box-shadow:0 2px 8px rgba(15,23,42,.14);}',
      'button{height:38px;padding:0 7px;font-size:12px;}',
      '.toggle{width:30px;padding:0}.sep{height:12px}',
      '.nav.collapsed{opacity:.65}.expand{width:38px;height:38px}',
      '}',
      'svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;flex:none;}'
    ].join('');

    var nav = document.createElement('div');
    nav.className = 'nav' + (collapsed ? ' collapsed' : '');
    nav.setAttribute('role', 'navigation');
    nav.setAttribute('aria-label', '知隅导航');

    if (typeof saved.bottom === 'number' && saved.bottom >= 8 && saved.bottom <= window.innerHeight - 56) {
      nav.style.bottom = saved.bottom + 'px';
    }

    function render() {
      nav.className = 'nav' + (collapsed ? ' collapsed' : '');
      if (collapsed) {
        nav.innerHTML =
          '<button type="button" class="expand" data-act="expand" title="展开知隅导航" aria-label="展开知隅导航">' +
          '<svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>' +
          '</button>';
      } else {
        var repoUrl = getRepoUrl();
        nav.innerHTML =
          '<button type="button" data-act="back" title="返回上一页">' +
          '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg><span>返回</span>' +
          '</button>' +
          '<span class="sep" aria-hidden="true"></span>' +
          '<button type="button" data-act="home" title="回到知隅首页">' +
          '<svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg><span>首页</span>' +
          '</button>' +
          (repoUrl
            ? '<span class="sep" aria-hidden="true"></span>' +
              '<button type="button" data-act="repo" title="查看本项目源码">' +
              '<svg viewBox="0 0 24 24"><path d="M16 18l6-6-6-6"/><path d="M8 6l-6 6 6 6"/></svg><span>源码</span>' +
              '</button>'
            : '') +
          '<button type="button" class="toggle" data-act="collapse" title="收起导航" aria-label="收起导航">×</button>';
      }
    }

    render();

    // 支持竖向拖动调整高度，避免遮挡页面左下角控件
    var dragging = false;
    var moved = false;
    var startY = 0;
    var startBottom = 16;

    function onStart(y) {
      dragging = true;
      moved = false;
      startY = y;
      var rect = nav.getBoundingClientRect();
      startBottom = Math.max(8, window.innerHeight - rect.bottom);
    }

    function onMove(y) {
      if (!dragging) return;
      var dy = startY - y;
      if (Math.abs(dy) > 6) moved = true;
      if (!moved) return;
      var next = Math.max(10, Math.min(window.innerHeight - 60, startBottom + dy));
      nav.style.bottom = Math.round(next) + 'px';
    }

    function onEnd() {
      if (!dragging) return;
      dragging = false;
      if (moved) {
        var rect = nav.getBoundingClientRect();
        saved.bottom = Math.round(Math.max(10, window.innerHeight - rect.bottom));
        saveState(saved);
      }
    }

    nav.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length === 1) onStart(e.touches[0].clientY);
    }, { passive: true });
    nav.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches.length === 1) onMove(e.touches[0].clientY);
    }, { passive: true });
    nav.addEventListener('touchend', onEnd, { passive: true });

    nav.addEventListener('mousedown', function (e) {
      if (e.button === 0) onStart(e.clientY);
    });
    window.addEventListener('mousemove', function (e) {
      if (dragging) onMove(e.clientY);
    });
    window.addEventListener('mouseup', onEnd);

    nav.addEventListener('click', function (e) {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
        return;
      }
      var btn = e.target && e.target.closest ? e.target.closest('button[data-act]') : null;
      if (!btn) return;
      var act = btn.getAttribute('data-act');
      if (act === 'back') goBack();
      else if (act === 'home') goHome();
      else if (act === 'repo') {
        var u = getRepoUrl();
        if (u) window.open(u, '_blank', 'noopener');
      }
      else if (act === 'collapse') {
        collapsed = true;
        saved.collapsed = true;
        saveState(saved);
        render();
      } else if (act === 'expand') {
        collapsed = false;
        saved.collapsed = false;
        saveState(saved);
        render();
      }
    });

    root.appendChild(style);
    root.appendChild(nav);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
