/* ===================================================================
   TUTOR TOOLS — two small tools for the tutoring checkers.
   number: { tool:'number', ask?, answer, unit?, traps?:[{v, m}], label? }
     Exact answers. Shows its own question, has a +/- button (phone number
     pads have no minus sign), and reads 1/40, 1,080, and a typed long minus.
   pick:   { tool:'pick', ask?, options:[{t, why}], ch, label? }
     Like choice, but every wrong option says why it is wrong.
     `ch` = djb2 hash of the right option's text.
   =================================================================== */
(function () {
  'use strict';
  function read(s) {
    s = ('' + s).replace(/[\u2212\u2013\u2014]/g, '-').replace(/[\s,]/g, '').replace(/\u00B0?C?$/i, '');
    var f = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(s);
    if (f && +f[2] !== 0) return f[1] / f[2];
    return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : NaN;
  }
  function same(a, b) { return Math.abs(a - b) < 0.005; }
  function show(v) { return ('' + v).replace('-', '\u2212'); }

  K.tool('number', {
    limit: 3,
    state: function () { return { val: '' }; },
    render: function (step, st, ref) {
      var at = '\'' + ref.p + '\',' + ref.s;
      return (step.ask ? '<div class="step-text">' + ref.esc(step.ask) + '</div>' : '') +
        '<div class="calc-row">' +
        '<button type="button" class="btn btn-reset" aria-label="Change the sign" onclick="K.act(' + at + ',\'sign\')">+/\u2212</button>' +
        '<input type="text" inputmode="decimal" autocomplete="off" aria-label="Your answer" value="' + ref.esc(st.val) + '" ' +
        'oninput="K.input(' + at + ',this.value)" onkeydown="if(event.key===\'Enter\')K.act(' + at + ',\'check\')">' +
        (step.unit ? '<span style="color:var(--muted);font-weight:500">' + ref.esc(step.unit) + '</span>' : '') +
        '<button class="btn btn-go" onclick="K.act(' + at + ',\'check\')">Check</button></div>';
    },
    act: function (step, st, action) {
      if (action !== 'sign') return;
      var v = ('' + st.val).trim();
      st.val = /^[-\u2212]/.test(v) ? v.slice(1) : '-' + v;
      st.fb = null;
    },
    check: function (step, st) {
      var v = read(st.val);
      if (isNaN(v)) return { fb: { t: 'err', m: 'Type a number.' }, tier: 'soft' };
      if (same(v, step.answer)) return { pass: true };
      var tr = step.traps || [];
      for (var i = 0; i < tr.length; i++) if (same(v, tr[i].v)) return { fb: { t: 'err', m: tr[i].m, diag: true } };
      return { fb: { t: 'err', m: 'Not yet. Check your paper and try again.' } };
    },
    summary: function (step) { return show(step.answer) + (step.unit ? ' ' + step.unit : ''); },
    entry: function (step, st) { return st.val === '' ? null : show(st.val) + (step.unit ? ' ' + step.unit : ''); }
  });

  K.tool('pick', {
    limit: 3,
    state: function (step) {
      var o = step.options.slice();
      for (var i = o.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; }
      return { selIdx: null, options: o };
    },
    render: function (step, st, ref) {
      var at = '\'' + ref.p + '\',' + ref.s, h = step.ask ? '<div class="step-text">' + ref.esc(step.ask) + '</div>' : '';
      h += '<div class="opt-stack">';
      st.options.forEach(function (o, i) {
        h += '<button class="opt-row' + (st.selIdx === i ? ' sel' : '') + '" onclick="K.act(' + at + ',\'pick\',' + i + ')">' + ref.esc(o.t) + '</button>';
      });
      h += '</div>';
      if (st.selIdx != null) h += '<div style="margin-top:10px"><button class="btn btn-go" onclick="K.act(' + at + ',\'check\')">Check</button></div>';
      return h;
    },
    act: function (step, st, action, i) { if (action === 'pick') { st.selIdx = i; st.fb = null; } },
    check: function (step, st, ctx) {
      if (st.selIdx == null) return { fb: { t: 'err', m: 'Tap an answer first.' }, tier: 'soft' };
      var o = st.options[st.selIdx];
      if (ctx.djb2(o.t) === step.ch) return { pass: true };
      return { fb: { t: 'err', m: o.why, diag: true } };
    },
    summary: function (step, st) { return st.selIdx == null ? 'done' : st.options[st.selIdx].t; },
    entry: function (step, st) { return st.selIdx == null ? null : st.options[st.selIdx].t; }
  });
})();
