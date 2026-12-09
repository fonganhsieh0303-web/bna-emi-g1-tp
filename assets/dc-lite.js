/* Daily Grind — minimal template runtime for the static site.
 * Renders <script type="text/x-dc-template"> with {{ path }} holes, <sc-for>, <sc-if>,
 * and onClick / onInput / onMouseEnter handlers returned by Component.renderVals().
 * Language and theme choices are remembered across pages (localStorage). */
(function () {
  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1 };
  var EVENTS = { onclick: 'click', oninput: 'input', onchange: 'change', onmouseenter: 'mouseenter', onmouseleave: 'mouseleave' };
  var KEEP = ['shEn', 'shDark'];

  function parse(src) {
    var re = /<!--[\s\S]*?-->|<\/([a-zA-Z0-9-]+)\s*>|<([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|[^<]+|</g;
    var root = { tag: '#root', attrs: [], kids: [] }, stack = [root], m;
    while ((m = re.exec(src))) {
      var top = stack[stack.length - 1];
      if (m[0].indexOf('<!--') === 0) continue;
      if (m[1]) {
        var name = m[1].toLowerCase();
        for (var i = stack.length - 1; i > 0; i--) if (stack[i].lc === name) { stack.length = i; break; }
        continue;
      }
      if (m[2]) {
        var tag = m[2].toLowerCase(), attrs = [], ar = /([^\s=>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g, a;
        while ((a = ar.exec(m[3] || ''))) attrs.push([a[1], a[2] != null ? a[2] : a[3] != null ? a[3] : a[4] != null ? a[4] : null]);
        var node = { tag: m[2], lc: tag, attrs: attrs, kids: [] };
        top.kids.push(node);
        if (!m[4] && !VOID[tag]) stack.push(node);
        continue;
      }
      top.kids.push({ text: m[0] });
    }
    return root;
  }
  function lc(n) { return n.lc || (n.tag || '').toLowerCase(); }

  function esc(s) { return String(s).replace(/&(?![a-zA-Z#0-9]+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function escA(s) { return String(s).replace(/&(?![a-zA-Z#0-9]+;)/g, '&amp;').replace(/"/g, '&quot;'); }

  function lookup(scope, path) {
    var parts = path.trim().split('.');
    var v;
    for (var i = scope.length - 1; i >= 0; i--) if (scope[i] && Object.prototype.hasOwnProperty.call(scope[i], parts[0])) { v = scope[i][parts[0]]; break; }
    for (var j = 1; j < parts.length; j++) v = v == null ? undefined : v[parts[j]];
    return v;
  }
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  function interp(str, scope) {
    return str.replace(HOLE, function (_, p) { var v = lookup(scope, p); return v == null || v === false ? '' : (typeof v === 'object' ? '' : String(v)); });
  }
  function single(str) { var m = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/.exec(str || ''); return m ? m[1] : null; }

  function render(node, scope, out, fns) {
    if (node.text != null) { out.push(esc(interp(node.text, scope)).replace(/&amp;(?=[a-zA-Z#0-9]+;)/g, '&')); return; }
    var name = lc(node);
    var attr = function (k) { for (var i = 0; i < node.attrs.length; i++) if (node.attrs[i][0].toLowerCase() === k) return node.attrs[i][1]; return null; };
    if (name === 'sc-for') {
      var list = lookup(scope, single(attr('list')) || '') || [], as = attr('as') || 'item';
      for (var i = 0; i < list.length; i++) { var s = {}; s[as] = list[i]; var sc = scope.concat([s]); node.kids.forEach(function (k) { render(k, sc, out, fns); }); }
      return;
    }
    if (name === 'sc-if') {
      var p = single(attr('value'));
      if (p ? lookup(scope, p) : false) node.kids.forEach(function (k) { render(k, scope, out, fns); });
      return;
    }
    if (name === '#root') { node.kids.forEach(function (k) { render(k, scope, out, fns); }); return; }
    var html = '<' + node.tag;
    node.attrs.forEach(function (a) {
      var k = a[0], v = a[1], kl = k.toLowerCase();
      if (EVENTS[kl]) { var f = lookup(scope, single(v) || ''); if (typeof f === 'function') { fns.push(f); html += ' data-dcev-' + EVENTS[kl] + '="' + (fns.length - 1) + '"'; } return; }
      if (kl.indexOf('hint-') === 0) return;
      if (v == null) { html += ' ' + k; return; }
      var sp = single(v);
      if (sp) {
        var val = lookup(scope, sp);
        if (val === false || val == null) { if (/^aria-|^data-/.test(kl)) html += ' ' + k + '="' + (val === false ? 'false' : '') + '"'; return; }
        if (val === true) { html += ' ' + k + '="' + (/^aria-|^data-/.test(kl) ? 'true' : '') + '"'; return; }
        html += ' ' + k + '="' + escA(val) + '"'; return;
      }
      html += ' ' + k + '="' + escA(interp(v, scope)) + '"';
    });
    if (VOID[name]) { out.push(html + '>'); return; }
    out.push(html + '>');
    node.kids.forEach(function (k) { render(k, scope, out, fns); });
    out.push('</' + node.tag + '>');
  }

  function DCLogic() { this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    var self = this, changed = false;
    Object.keys(patch || {}).forEach(function (k) { if (self.state[k] !== patch[k]) changed = true; });
    if (!changed) return;
    Object.keys(patch || {}).forEach(function (k) { self.state[k] = patch[k]; if (KEEP.indexOf(k) >= 0) { try { localStorage.setItem('dg_' + k, JSON.stringify(patch[k])); } catch (e) {} } });
    if (!self._q) { self._q = true; Promise.resolve().then(function () { self._q = false; self._render(); }); }
  };
  window.DCLogic = DCLogic;

  window.DCLite = {
    mount: function (Comp) {
      var tpl = parse(document.getElementById('dc-template').textContent);
      var app = document.getElementById('app');
      var inst = new Comp();
      inst.state = inst.state || {};
      KEEP.forEach(function (k) { try { var v = localStorage.getItem('dg_' + k); if (v != null) inst.state[k] = JSON.parse(v); } catch (e) {} });
      inst._render = function () {
        var act = document.activeElement, actKey = null, selS = null, selE = null;
        if (act && app.contains(act) && (act.tagName === 'INPUT' || act.tagName === 'TEXTAREA')) {
          actKey = Array.prototype.indexOf.call(app.querySelectorAll('input,textarea'), act);
          try { selS = act.selectionStart; selE = act.selectionEnd; } catch (e) {}
        }
        var openD = Array.prototype.map.call(app.querySelectorAll('details'), function (d) { return d.open; });
        var vals = inst.renderVals() || {}, out = [], fns = [];
        render(tpl, [vals], out, fns);
        app.innerHTML = out.join('');
        Array.prototype.forEach.call(app.querySelectorAll('details'), function (d, i) { if (openD[i]) d.open = true; });
        Object.keys(EVENTS).forEach(function (k) {
          var ev = EVENTS[k];
          Array.prototype.forEach.call(app.querySelectorAll('[data-dcev-' + ev + ']'), function (el) {
            var f = fns[+el.getAttribute('data-dcev-' + ev)];
            el.addEventListener(ev, function (e) { f.call(inst, e); });
          });
        });
        if (actKey != null && actKey >= 0) {
          var el = app.querySelectorAll('input,textarea')[actKey];
          if (el) { el.focus(); try { if (selS != null) el.setSelectionRange(selS, selE); } catch (e) {} }
        }
        document.documentElement.style.colorScheme = inst.state.shDark ? 'dark' : 'light';
      };
      inst._render();
    }
  };
})();
