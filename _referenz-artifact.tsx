<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fitness-Tracker</title>
<meta name="claude:search" content="Persönlicher Kalorien- und Makro-Tracker fürs Handy: Lebensmittel wie „100g Mozzarella“ eintippen, Claude ergänzt Kalorien, Protein, Kohlenhydrate und Fett, ein großer Ring zeigt, was heute noch fehlt. Einträge lassen sich direkt bearbeiten und per Ziehen zwischen Mahlzeiten verschieben. Mit Phasen wie Diät, Lean Bulk und Bulk, Trainingsplan mit mehreren Einheiten pro Tag, Schritten, Rezepten, Etikett-Fotos und Wochenauswertung. Der Reiter Training zeigt animierte Übungen für Rücken, Brust, Bizeps, Trizeps, Schulter, Nacken und Bauch, fürs Studio, mit Kurzhanteln oder ohne Geräte, und prüft, welche Muskelpartien diese Woche noch fehlen. Ähnlich wie MyFitnessPal.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600;700&display=swap">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0b0b0c);--s1:light-dark(#f4f4f1,#161618);--s2:light-dark(#e5e5e1,#2a2a2e);--ink:light-dark(#141414,#f2f2ee);--mute:light-dark(#5c5c58,#a6a6a1);--line:light-dark(#e1e1dc,#2e2e33);--acc:light-dark(#e8420e,#ff6a3a);--pro:light-dark(#2d5bff,#7f9bff);--carb:light-dark(#d08a00,#ffc142);--fat:light-dark(#cc2f7a,#ff6aab);--fig:light-dark(#34343a,#deded8);--fig2:light-dark(#b4b4ae,#5f5f66);--eq:light-dark(#7c7c76,#8e8e95);--eq2:light-dark(#cdcdc7,#44444b);--cab:light-dark(#5a5a56,#a3a3a9);--mat:light-dark(#e6e6e0,#232328);--twl:light-dark(#4a7fd0,#7fa8ee);--ff:"Barlow",system-ui,-apple-system,"Segoe UI",sans-serif;--fc:"Barlow Condensed","Barlow",system-ui,sans-serif;--r:16px}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:72px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 var(--ff);overflow-x:clip;-webkit-tap-highlight-color:transparent}
h1,h2,h3{font-family:var(--fc);font-weight:700;line-height:1.05;margin:0}
button,input,select,textarea{font:inherit;color:inherit}
button{cursor:pointer;border:0;background:none;padding:0}
:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
.n{font-family:var(--fc);font-variant-numeric:tabular-nums}
.mute{color:var(--mute)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
[hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style>
</head>
<body>
<style>
.top{position:sticky;top:0;z-index:20;background:var(--bg);border-bottom:1px solid var(--line)}
.top .in{max-width:1180px;margin:0 auto;padding:8px 16px;display:flex;align-items:center;gap:12px;min-height:58px}
.brand{font:800 24px/1 var(--fc);display:flex;align-items:center;gap:8px;margin-right:auto}
.brand svg{width:28px;height:28px;color:var(--acc)}
nav.tabs{display:flex;gap:4px}
nav.tabs button{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;padding:6px 14px;border-radius:12px;font-weight:600;font-size:13px;color:var(--mute)}
nav.tabs button svg{width:24px;height:24px}
nav.tabs .tl{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
nav.tabs button[aria-current=page]{color:var(--ink)}
nav.tabs button[aria-current=page] svg{color:var(--acc)}
@media (max-width:899px){nav.tabs{position:fixed;left:0;right:0;bottom:0;z-index:30;background:var(--bg);border-top:1px solid var(--line);justify-content:space-around;padding:4px 6px calc(4px + env(safe-area-inset-bottom))}nav.tabs button{flex:1;padding:6px 2px}body{padding-bottom:84px}}
@media (max-width:440px){nav.tabs{gap:0;padding-left:2px;padding-right:2px}nav.tabs button{padding:6px 0;font-size:12px}}
@media (min-width:900px){nav.tabs button{flex-direction:row;gap:8px;font-size:16px}}
@media (min-width:900px) and (max-width:1060px){nav.tabs button{padding:6px 10px;font-size:15px}}
.wrap{max-width:1180px;margin:0 auto;padding:16px}
.card{background:var(--s1);border:1px solid var(--line);border-radius:var(--r);padding:16px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:10px 18px;border-radius:12px;background:var(--ink);color:var(--bg);font-weight:700;font-size:16px;text-align:center}
.btn.acc{background:var(--acc);color:#fff}
.btn.line{background:transparent;color:var(--ink);border:1.5px solid var(--line)}
a.btn{text-decoration:none}
.btn.wide{width:100%}
.btn.big{min-height:56px;font-size:18px}
.btn:disabled{opacity:.45;cursor:default}
.btn svg,.chip svg{width:20px;height:20px;flex:none}
.chip{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 12px;border-radius:999px;background:var(--bg);border:1.5px solid var(--line);font-weight:600;font-size:14px;white-space:nowrap}
.chip[aria-pressed=true],.chip.dark{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.ib{display:inline-grid;place-items:center;width:44px;height:44px;flex:none;border-radius:12px;background:var(--s1);border:1px solid var(--line)}
.ib svg{width:22px;height:22px}
.ib:disabled{opacity:.35}
.inp{width:100%;min-height:48px;padding:10px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--bg);font-size:16px;font-weight:500}
textarea.inp{resize:vertical;min-height:84px;line-height:1.4}
.fld{display:grid;gap:6px;font-weight:600;font-size:14px}
.seg{display:flex;gap:6px;flex-wrap:wrap}
.seg>button,.seg>label{position:relative;flex:1 1 auto;min-height:44px;padding:8px 12px;border-radius:10px;background:var(--bg);border:1.5px solid var(--line);font-weight:600;font-size:15px;display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer}
.seg>[aria-checked=true],.seg>[aria-selected=true],.seg>[aria-pressed=true],.seg>label:has(input:checked){background:var(--ink);color:var(--bg);border-color:var(--ink)}
.seg>label input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}
.seg>label:has(input:focus-visible){outline:3px solid var(--acc);outline-offset:2px}
.seg.wrap>label{flex:0 1 auto}
.g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
@media (max-width:440px){.g4{grid-template-columns:repeat(2,minmax(0,1fr))}}
.s{font-size:14px;color:var(--mute);margin:0}
.spin{display:inline-block;width:18px;height:18px;flex:none;border:2.5px solid var(--s2);border-top-color:var(--acc);border-radius:50%;animation:sp .8s linear infinite;vertical-align:-3px}
@keyframes sp{to{transform:rotate(360deg)}}
.note{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:12px 14px;border-radius:12px;background:var(--s1);border:1.5px solid var(--acc);font-size:15px;margin-bottom:12px}
.note .sp{margin-left:auto;display:flex;gap:8px}
.banner{max-width:1180px;margin:0 auto;padding:12px 16px 0}
.banner:empty{display:none}
.banner .note{margin:0;border-color:var(--line)}
#sheet{position:fixed;inset:0;z-index:50;display:grid;align-items:end}
#sheet .scrim{position:absolute;inset:0;background:rgb(0 0 0/.5)}
#panel{position:relative;max-height:92vh;overflow:auto;background:var(--bg);border-radius:20px 20px 0 0;padding:18px 16px calc(22px + env(safe-area-inset-bottom));width:100%;max-width:620px;margin:0 auto;display:grid;gap:14px;align-content:start;box-shadow:0 -10px 40px rgb(0 0 0/.25)}
@media (min-width:700px){#sheet{align-items:center}#panel{border-radius:20px;max-height:88vh}}
.shead{display:flex;align-items:flex-start;gap:12px}
.shead h2{flex:1;font-size:30px;padding-top:6px}
.status{display:flex;align-items:center;gap:10px;margin:0;font-weight:600}
.status.err{color:var(--fat)}
.ag{display:grid;gap:6px}
.agh{font:700 17px/1 var(--fc);color:var(--mute)}
.mins{display:flex;gap:6px;flex-wrap:wrap}
#toast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(96px + env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:10px;width:max-content;max-width:min(580px,calc(100% - 24px));padding:10px 12px 10px 16px;border-radius:14px;background:var(--ink);color:var(--bg);font-weight:600;font-size:15px;box-shadow:0 10px 30px rgb(0 0 0/.3)}
#toast button{color:inherit;font-weight:800;text-decoration:underline;text-underline-offset:3px;min-height:40px;padding:0 4px;white-space:nowrap}
@media (min-width:900px){#toast{bottom:24px}}
.load{display:grid;place-items:center;gap:12px;min-height:50vh;text-align:center;color:var(--mute);font-weight:600}
.load .spin{width:40px;height:40px;border-width:4px}
.ghost{position:fixed;z-index:80;pointer-events:none;margin:0;background:var(--bg)!important;border:1.5px solid var(--acc)!important;border-radius:12px;box-shadow:0 14px 34px rgb(0 0 0/.28);transform:rotate(-1.5deg) scale(1.02)}
body.dragging,body.dragging *{cursor:grabbing!important;-webkit-user-select:none!important;user-select:none!important}
</style>
<header class="top"><div class="in">
  <div class="brand"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 3a9 9 0 1 1-8.6 6.4"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/></svg>Fitness-Tracker</div>
  <nav class="tabs" id="tabs" aria-label="Bereiche" hidden>
    <button data-act="go" data-v="today" aria-current="page"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5" opacity=".35"/><path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5"/></svg><span class="tl">Heute</span></button>
    <button data-act="go" data-v="week"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 20v-8M12 20V5M19 20v-5"/></svg><span class="tl">Woche</span></button>
    <button data-act="go" data-v="train"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"/></svg><span class="tl">Training</span></button>
    <button data-act="go" data-v="foods"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 7.5c-3-2.2-7.5-.4-7.5 4.4 0 4.6 3.2 9.1 5.4 9.1 1.1 0 1.4-.6 2.1-.6s1 .6 2.1.6c2.2 0 5.4-4.5 5.4-9.1 0-4.8-4.5-6.6-7.5-4.4z"/><path d="M12 7.5c0-2.2 1-3.7 3-4.5"/></svg><span class="tl">Lebensmittel</span></button>
    <button data-act="go" data-v="profile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.6-4 4.6-6 8-6s6.4 2 8 6"/></svg><span class="tl">Profil</span></button>
  </nav>
</div></header>
<div id="banners" class="banner"></div>
<main>
<section id="v-loading" class="view"><div class="wrap load"><span class="spin"></span><p>Lade deinen Tracker …</p></div></section>

<section id="v-today" class="view" hidden>
<style>
.today{display:grid;gap:14px}
@media (min-width:900px){.today{grid-template-columns:minmax(0,5fr) minmax(0,6fr);align-items:start;gap:20px}}
.colL,.colR,#meals{display:grid;gap:14px}
#adjBanner:empty{display:none}
#adjBanner .note{margin:0}
@media (max-width:899px){.colL,.colR{display:contents}.daynav{order:0}#adjBanner{order:1}.hero{order:2}#addForm{order:3}#meals{order:4}#sportBox{order:5}#stepCard{order:6}#wCard{order:7}}
.daynav{display:flex;align-items:center;gap:10px}
.daynav .t{flex:1}
.daynav h1{font-size:clamp(34px,8vw,44px)}
.daynav .d{font-size:15px;color:var(--mute);font-weight:500}
.hero{display:grid;gap:14px;padding:16px}
.hrow{display:flex;gap:8px;flex-wrap:wrap}
.hgrid{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:16px;align-items:center}
@media (max-width:340px){.hgrid{grid-template-columns:1fr}}
.ringbox{position:relative;width:100%;max-width:230px;aspect-ratio:1;margin:0 auto}
.ringbox svg{width:100%;height:100%;transform:rotate(-90deg);display:block}
.ringbox circle{transition:stroke-dasharray .6s}
.ringbox .c{position:absolute;inset:0;display:grid;place-content:center;text-align:center}
.ringbox .big{font:800 clamp(30px,9vw,54px)/1 var(--fc)}
.ringbox .lbl{font-size:14px;color:var(--mute);font-weight:600;margin-top:2px}
.macro{display:grid;gap:12px}
.mrow .h{display:flex;justify-content:space-between;align-items:baseline;gap:6px;font-weight:600;font-size:15px}
.mrow .h .n{font-size:19px;white-space:nowrap}
.mrow .h .n small{font-size:14px;color:var(--mute)}
.bar{height:12px;border-radius:99px;background:var(--s2);overflow:hidden;margin:5px 0 3px}
.bar i{display:block;height:100%;border-radius:99px;transition:width .6s}
.mrow .s{font-size:13px}
.kstats{display:flex;gap:6px 18px;flex-wrap:wrap;font-size:14px;color:var(--mute);border-top:1px solid var(--line);padding-top:12px}
.kstats b{font:700 19px/1 var(--fc);color:var(--ink);margin-right:4px}
.add{display:grid;gap:12px}
.add .lab{font:700 22px/1.1 var(--fc)}
.qrow{display:flex;gap:8px}
.qrow .inp{min-height:54px;font-size:17px}
.send{display:grid;place-items:center;width:54px;height:54px;flex:none;border-radius:14px;background:var(--acc);color:#fff}
.send svg{width:26px;height:26px}
.tools{display:flex;gap:8px;flex-wrap:wrap}
.quick{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin}
.quick .chip{flex:none;background:var(--s2);border-color:transparent}
.quick .chip.r{background:var(--ink);color:var(--bg)}
.hint{margin:0;font-size:14px;color:var(--mute)}
.hint:empty{display:none}
.meal{background:var(--s1);border:1px solid var(--line);border-radius:var(--r);padding:6px 6px 8px;transition:outline-color .15s}
.meal.drop{outline:2.5px dashed var(--acc);outline-offset:3px;background:var(--bg)}
.mh{display:flex;align-items:center;gap:10px;padding:8px 8px 6px 10px}
.mh h2{font-size:25px;flex:1}
.mh .n{font-size:17px;color:var(--mute);font-weight:600;white-space:nowrap}
.mh .ib{width:40px;height:40px;background:var(--bg)}
.er{display:flex;width:100%;align-items:center;gap:12px;text-align:left;padding:10px;border-radius:12px;min-height:58px;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
.er:hover{background:var(--s2)}
.er.lifted{opacity:.3}
.er .nm{flex:1;font-weight:600;line-height:1.25}
.er small{display:block;font-weight:500;font-size:13px;color:var(--mute);margin-top:2px}
.er .kv{text-align:right;white-space:nowrap}
.er .kv b{font:700 21px/1 var(--fc)}
.er .kv b span{font-size:14px;color:var(--mute);font-weight:600}
.edw{background:var(--bg);border:1.5px solid var(--acc);border-radius:14px;margin:2px 0}
.edw .er:hover{background:transparent}
.ed{display:grid;gap:10px;padding:0 10px 12px}
.qty{display:flex;align-items:center;gap:8px}
.qty .inp{max-width:110px;text-align:center;font:700 21px/1 var(--fc)}
.qty .u{flex:1;font-weight:600;color:var(--mute);font-size:14px;line-height:1.25}
.ed .seg>button{min-height:40px;font-size:14px;padding:6px 8px}
.edb{display:flex;gap:8px;flex-wrap:wrap}
.edb .dark{margin-left:auto}
.empty{margin:0;padding:2px 10px 10px;color:var(--mute);font-size:14px}
.tip{margin:0;font-size:13px;color:var(--mute);text-align:center}
.job{display:flex;align-items:center;flex-wrap:wrap;gap:8px 10px;padding:10px 12px;border-radius:12px;background:var(--bg);border:1.5px dashed var(--line);margin:4px;font-size:15px}
.job .t{flex:1 1 180px;font-weight:600}
.job .t small{display:block;font-weight:500;color:var(--mute)}
.job.err{border-color:var(--fat);border-style:solid}
.job .chip{min-height:36px}
.act{display:flex;align-items:center;gap:8px 10px;flex-wrap:wrap;padding:10px;border-radius:12px;margin:2px 0}
.act.plan{background:var(--bg);border:1.5px dashed var(--line)}
.act.skip{opacity:.6}
.act .nm{flex:1 1 150px;font-weight:600;line-height:1.25}
.act .nm small{display:block;font-weight:500;color:var(--mute);font-size:13px;margin-top:2px}
.act .k{font:700 21px/1 var(--fc);white-space:nowrap}
.act .bt{display:flex;gap:6px;flex-wrap:wrap}
.wh{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:10px}
.wh h2{font-size:25px}
.wrow{display:flex;gap:8px;align-items:center;margin-bottom:10px}
.wrow .inp{max-width:130px;font-size:20px;font-weight:700;font-family:var(--fc)}
.wrow .u{font-weight:700;color:var(--mute);margin-right:auto}
#wCard p+p,#stepCard p+p{margin-top:6px}
</style>
<div class="wrap today">
 <div class="colL">
  <div class="daynav">
    <button class="ib" data-act="day" data-v="-1" aria-label="Vorheriger Tag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
    <div class="t"><h1 id="dTitle">Heute</h1><div class="d" id="dSub"></div></div>
    <button class="chip" id="toToday" data-act="today" hidden>Zu heute</button>
    <button class="ib" data-act="day" data-v="1" aria-label="Nächster Tag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
  </div>
  <div class="card hero">
    <div class="hrow"><button class="chip" id="trainChip" data-act="train" aria-pressed="false"></button><button class="chip" id="phaseChip" data-act="go" data-v="profile"></button></div>
    <div class="hgrid">
      <div class="ringbox"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" style="stroke:var(--s2)" stroke-width="13"/><circle id="ringA" cx="60" cy="60" r="52" fill="none" style="stroke:var(--acc)" stroke-width="13" stroke-linecap="round" stroke-dasharray="0 327"/><circle id="ringB" cx="60" cy="60" r="52" fill="none" style="stroke:var(--ink)" stroke-width="13" stroke-linecap="round" stroke-dasharray="0 327"/></svg><div class="c"><span class="big n" id="kLeft">–</span><span class="lbl" id="kLbl">kcal übrig</span></div></div>
      <div class="macro" id="macros"></div>
    </div>
    <div class="kstats" id="kStats"></div>
    <button class="btn line wide" data-act="suggest"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/></svg>Was soll ich noch essen?</button>
  </div>
  <form class="card add" id="addForm" autocomplete="off">
    <label for="q" class="lab">Was hast du gegessen oder trainiert?</label>
    <div class="qrow">
      <input id="q" class="inp" type="text" enterkeyhint="send" placeholder="z. B. 100g Mozzarella, 2 Eier" autocomplete="off" autocapitalize="sentences" spellcheck="false">
      <button class="send" type="submit" aria-label="Eintragen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
    </div>
    <div class="seg" id="mealSeg" role="radiogroup" aria-label="Mahlzeit">
      <button type="button" role="radio" data-act="meal" data-v="fr" aria-checked="false">Frühstück</button>
      <button type="button" role="radio" data-act="meal" data-v="mi" aria-checked="false">Mittag</button>
      <button type="button" role="radio" data-act="meal" data-v="ab" aria-checked="false">Abend</button>
      <button type="button" role="radio" data-act="meal" data-v="sn" aria-checked="false">Snacks</button>
    </div>
    <div class="tools">
      <button type="button" class="chip" id="labelBtn" data-act="label" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>Etikett-Foto</button>
      <button type="button" class="chip" id="webBtn" data-act="web" aria-pressed="false" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.6 3 14.4 0 18M12 3c-3 3.6-3 14.4 0 18"/></svg>Websuche für Marken</button>
      <button type="button" class="chip" data-act="manual"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>Manuell</button>
    </div>
    <div class="quick" id="quick" aria-label="Schnell wieder eintragen"></div>
    <p class="hint" id="aiHint"></p>
  </form>
  <div class="card" id="wCard"></div>
 </div>
 <div class="colR">
  <div id="adjBanner"></div>
  <div id="meals"></div>
  <div id="sportBox"></div>
  <div class="card" id="stepCard"></div>
 </div>
</div>
</section>

<section id="v-week" class="view" hidden>
<style>
.whead{display:flex;align-items:center;gap:10px}
.whead .t{flex:1}
.whead h1{font-size:clamp(30px,7vw,46px)}
.whead .d{color:var(--mute);font-weight:500}
.kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:16px 0}
@media (min-width:760px){.kpis{grid-template-columns:repeat(4,minmax(0,1fr))}}
.kpi{background:var(--s1);border:1px solid var(--line);border-radius:var(--r);padding:14px}
.kpi span{font-size:14px;color:var(--mute);font-weight:600}
.kpi b{display:block;font:800 clamp(28px,7vw,36px)/1.05 var(--fc);margin:4px 0 2px}
.kpi small{font-size:13px;color:var(--mute)}
.kpi.a b{color:var(--acc)}
.wgrid{display:grid;gap:14px}
@media (min-width:900px){.wgrid{grid-template-columns:minmax(0,7fr) minmax(0,5fr);align-items:start}}
.wgrid h2{font-size:25px;margin-bottom:6px}
.drow{display:grid;grid-template-columns:62px minmax(0,1fr) 9.4em;gap:4px 12px;align-items:center;padding:10px 4px;border-bottom:1px solid var(--line);width:100%;text-align:left;border-radius:8px}
.drow:last-of-type{border-bottom:0}
button.drow:hover{background:var(--s2)}
.drow .dl{font:700 20px/1 var(--fc)}
.drow .dl small{display:block;font:500 12px/1.3 var(--ff);color:var(--mute)}
.drow .dl small.tr{color:var(--acc);font-weight:700}
.track{display:block;position:relative;height:10px;border-radius:99px;background:var(--s2);margin:3px 0}
.track.thin{height:6px}
.track i{position:absolute;left:0;top:0;bottom:0;border-radius:99px}
.track u{position:absolute;top:-3px;bottom:-3px;width:2px;border-radius:2px;background:var(--ink);left:76.9%}
.drow .v{text-align:right;font-size:13px;color:var(--mute);line-height:1.35}
.drow .v b{font:700 18px/1 var(--fc);color:var(--ink)}
.hit{color:var(--acc);font-weight:800}
.legend{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--mute);margin:8px 0 2px}
.legend i{display:inline-block;width:12px;height:6px;border-radius:3px;margin-right:6px;vertical-align:2px}
#wSvg{width:100%;display:block;margin-top:6px}
.rev{white-space:pre-line;margin:6px 0 14px;font-size:16px}
</style>
<div class="wrap" id="weekBox"></div>
</section>

<section id="v-train" class="view" hidden>
<style>
.thead h1{font-size:clamp(32px,7vw,46px)}
.thead p{margin:8px 0 14px;color:var(--mute);max-width:64ch}
#tEq{margin-bottom:14px}
.cov{display:grid;gap:10px;margin-bottom:20px}
.covh{display:flex;align-items:center;gap:14px}
.covh b{font:800 42px/1 var(--fc);white-space:nowrap}
.covh b small{font-size:22px;font-weight:700;color:var(--mute)}
.covh span{font-weight:700;font-size:16px;line-height:1.25}
.covh span small{display:block;font-weight:500;font-size:13px;color:var(--mute);margin-top:3px}
.gtg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
@media (max-width:639px){.gt:last-child:nth-child(odd){grid-column:1/-1}}
@media (min-width:640px){.gtg{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media (min-width:1100px){.gtg{grid-template-columns:repeat(7,minmax(0,1fr))}}
.gt{display:grid;gap:7px;align-content:start;text-align:left;padding:9px 11px 10px;border-radius:12px;background:var(--bg);border:1.5px solid var(--line)}
.gt[aria-pressed=true]{border-color:var(--acc);box-shadow:inset 0 0 0 1.5px var(--acc)}
.gt b{font:700 18px/1.1 var(--fc);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gt .r{display:flex;align-items:center;gap:8px}
.gt .segs{flex:1}
.gt .c{display:inline-flex;align-items:center;gap:2px;font:700 15px/1 var(--fc);color:var(--mute);white-space:nowrap}
.gt .c svg{width:15px;height:15px}
.gt.full .c{color:var(--acc)}
.segs{display:flex;gap:3px}
.segs i{flex:1;height:7px;border-radius:4px;background:var(--s2)}
.segs i.on{background:var(--acc)}
#tGrp{scroll-margin-top:72px}
.ghd{display:flex;align-items:baseline;gap:4px 12px;flex-wrap:wrap;margin:4px 0 10px}
.ghd h2{font-size:clamp(30px,6.5vw,38px)}
.plist{display:grid;gap:6px;margin-bottom:14px}
@media (min-width:900px){.plist{grid-template-columns:repeat(2,minmax(0,1fr))}}
.prt{display:flex;align-items:flex-start;gap:12px;padding:11px 12px;border-radius:12px;background:var(--s1);border:1px solid var(--line)}
.prt .pi{display:grid;place-items:center;width:26px;height:26px;flex:none;border-radius:50%;border:2px solid var(--mute);opacity:.55}
.prt.on .pi{background:var(--acc);border-color:var(--acc);color:#fff;opacity:1}
.prt .pi svg{width:16px;height:16px}
.prt .pn{flex:1;font-weight:600;line-height:1.3;padding-top:2px}
.prt .pn small{display:block;font-weight:500;font-size:14px;color:var(--mute);margin-top:3px;line-height:1.5}
.prt .pd{font:700 17px/1.3 var(--fc);color:var(--acc);padding-top:2px;white-space:nowrap}
.lnk{display:inline;color:var(--ink);font-weight:700;text-decoration:underline;text-decoration-color:var(--acc);text-decoration-thickness:2px;text-underline-offset:3px;padding:4px 0}
.xlegend{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--mute);margin:0 0 12px}
.xlegend i{flex:none;width:16px;height:7px;border-radius:4px;background:var(--acc)}
.xgrid{display:grid;gap:12px}
@media (min-width:700px){.xgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (min-width:1100px){.xgrid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.xgrid .nextg{grid-column:1/-1;margin-top:4px}
.xc{display:grid;align-content:start;background:var(--s1);border:1px solid var(--line);border-radius:var(--r);overflow:hidden;scroll-margin-top:76px}
.xc.flash{outline:3px solid var(--acc);outline-offset:-3px}
.xfig{position:relative;display:block;width:100%;background:var(--bg);border-bottom:1px solid var(--line);cursor:pointer}
.xfig>svg{display:block;width:100%;height:auto;aspect-ratio:4/3;max-height:270px;margin:0 auto}
.xfig:focus-visible{outline-offset:-4px}
.xfig .pp{position:absolute;right:8px;top:8px;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--s1);border:1px solid var(--line);color:var(--ink);opacity:.85}
.xfig .pp svg{width:16px;height:16px}
.xfig .cap{position:absolute;left:10px;top:8px;font-size:12px;font-weight:600;color:var(--mute)}
.xb{display:grid;gap:10px;padding:14px 14px 16px}
.xb h3{font-size:25px}
.xmeta{display:flex;flex-wrap:wrap;gap:6px}
.xt{display:inline-flex;align-items:center;gap:3px;padding:3px 10px;border-radius:99px;background:var(--s2);font-size:13px;font-weight:700;color:var(--mute);line-height:1.3}
.xt.on{background:var(--acc);color:#fff}
.xt.on::before{content:"✓";font-weight:800}
.xt.eqt{background:transparent;border:1.5px solid var(--line);padding:1.5px 9px}
.xreps{margin:0;font-size:14px;color:var(--mute);font-weight:600}
.xreps b{font:700 21px/1 var(--fc);color:var(--ink);margin-left:4px}
.xcues{margin:0;padding-left:20px;display:grid;gap:4px;font-size:15px;line-height:1.4}
.xalt{margin:0;font-size:14px;color:var(--mute)}
.xwarn{margin:0;font-size:14px;line-height:1.4;padding:8px 10px;border-radius:10px;border:1.5px solid var(--carb);background:var(--bg)}
.xbtns{display:flex;flex-wrap:wrap;gap:8px;margin-top:2px}
.xbtns .btn{flex:1 1 auto;min-height:46px;padding:8px 14px;font-size:15px}
.btn.tg[aria-pressed=true]{background:var(--acc);color:#fff;border-color:var(--acc)}
.fig line{stroke-linecap:round}
.fig line.b{stroke:var(--fig)}.fig line.b.far{stroke:var(--fig2)}
.fig circle.b,.fig circle.bf{fill:var(--fig)}.fig circle.bf.far{fill:var(--fig2)}
.fig polygon.torso{fill:var(--fig);stroke:var(--fig);stroke-width:8;stroke-linejoin:round}
.fig line.hl{stroke:var(--acc)}.fig circle.hl{fill:var(--acc)}
.fig rect.eq,.fig circle.eq{fill:var(--eq)}.fig line.eq{stroke:var(--eq)}.fig circle.eq.far{fill:var(--eq2)}
.fig line.eq2{stroke:var(--eq2)}.fig rect.eq2,.fig circle.eq2{fill:var(--eq2)}
.fig circle.eqi{fill:var(--bg)}.fig line.cab{stroke:var(--cab)}.fig line.twl{stroke:var(--twl)}
.fig rect.mat{fill:var(--mat)}.fig .fl{stroke:var(--line);stroke-width:2}.fig circle.push{fill:var(--acc)}
</style>
<div class="wrap">
  <div class="thead"><h1>Training</h1><p>Übungen als Animation für jede Muskelgruppe. Hake ab, was du gemacht hast, dann siehst du, welche Partien diese Woche noch fehlen.</p></div>
  <div id="tHint"></div>
  <div class="seg" id="tEq" role="radiogroup" aria-label="Ausrüstung">
    <button type="button" role="radio" data-act="tEq" data-v="gym" aria-checked="true">Studio</button>
    <button type="button" role="radio" data-act="tEq" data-v="home" aria-checked="false">Kurzhanteln</button>
    <button type="button" role="radio" data-act="tEq" data-v="body" aria-checked="false">Ohne Geräte</button>
  </div>
  <div id="tCov"></div>
  <div id="tGrp"></div>
  <div id="tCards" class="xgrid"></div>
</div>
</section>

<section id="v-foods" class="view" hidden>
<style>
.fhead h1{font-size:clamp(32px,7vw,46px)}
.fhead p{margin:8px 0 16px;color:var(--mute);max-width:62ch}
.frow{display:flex;gap:8px;margin:12px 0}
.frow .btn{flex:none}
.flist{display:grid;gap:6px}
.flist .er{background:var(--s1);border:1px solid var(--line)}
.flist .er:hover{background:var(--s2)}
.tag{display:inline-block;font-size:12px;font-weight:700;padding:1px 7px;border-radius:99px;background:var(--s2);color:var(--mute);margin-left:6px;vertical-align:1px}
</style>
<div class="wrap">
  <div class="fhead"><h1>Meine Lebensmittel</h1><p>Alles, was du einmal einträgst, wird hier gemerkt und beim nächsten Mal sofort erkannt, immer mit denselben Werten. Tippe auf einen Eintrag, um Werte zu korrigieren.</p></div>
  <div class="seg" role="tablist" aria-label="Liste">
    <button role="tab" id="tabF" data-act="ftab" data-v="foods" aria-selected="true">Lebensmittel</button>
    <button role="tab" id="tabR" data-act="ftab" data-v="recipes" aria-selected="false">Rezepte</button>
  </div>
  <div class="frow"><input id="fq" class="inp" type="search" placeholder="Suchen …" aria-label="Suchen"><button class="btn" data-act="newItem" id="fNew">+ Neu</button></div>
  <div id="flist" class="flist"></div>
</div>
</section>

<section id="v-profile" class="view" hidden>
<style>
.intro{margin:6px 0 18px}
.intro h1{font-size:clamp(34px,7vw,50px)}
.intro p{margin:10px 0 0;max-width:62ch;color:var(--mute);font-size:17px}
.pgrid{display:grid;gap:14px}
@media (min-width:900px){.pgrid{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}}
.pgrid .card{display:grid;gap:12px}
.pgrid h2{font-size:24px}
.opts{display:grid;gap:8px}
.opt{position:relative;display:grid;gap:2px;padding:12px 14px;border-radius:12px;border:1.5px solid var(--line);background:var(--bg);cursor:pointer}
.opt b{font:700 20px/1.1 var(--fc)}
.opt span{font-size:14px;color:var(--mute)}
.opt:has(input:checked){border-color:var(--acc);box-shadow:inset 0 0 0 1.5px var(--acc)}
.opt:has(input:focus-visible){outline:3px solid var(--acc);outline-offset:2px}
.opt input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}
.pled{display:grid}
.prow{display:grid;grid-template-columns:34px minmax(0,1fr) 44px;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
.prow:last-child{border:0}
.prow>b{font:700 19px/1 var(--fc)}
.pitems{display:flex;flex-wrap:wrap;gap:6px}
.pchip{display:inline-flex;align-items:center;gap:2px;min-height:40px;padding:2px 2px 2px 12px;border-radius:999px;background:var(--acc);color:#fff;font-weight:600;font-size:14px}
.pchip button{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;color:#fff}
.pchip svg{width:16px;height:16px}
.tog{display:flex;gap:12px;align-items:flex-start;font-size:15px;cursor:pointer}
.tog input{width:22px;height:22px;margin:2px 0 0;accent-color:var(--acc);flex:none}
.tog b{display:block}
details.fine summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}
details.fine[open] summary{margin-bottom:8px}
.prev{margin:14px 0 6px;display:grid;gap:12px}
.prev h2{font-size:24px}
.wk7{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;align-items:end}
.wk7>div{display:grid;gap:4px;justify-items:center;text-align:center}
.wk7 span{font-size:13px;font-weight:700;color:var(--mute)}
.wk7 b{font:700 15px/1 var(--fc)}
.wk7 i{display:block;width:72%;border-radius:6px 6px 2px 2px;background:var(--s2)}
.wk7 .t i{background:var(--acc)}
.wk7 small{font-size:11px;color:var(--mute);line-height:1.1}
.perr{color:var(--fat);font-weight:600;min-height:1.5em;margin:8px 0}
.adjlog{display:grid;gap:4px;font-size:14px;color:var(--mute)}
</style>
<form id="pf" class="wrap" novalidate autocomplete="off"></form>
</section>
</main>

<div id="sheet" hidden><div class="scrim" data-act="close"></div><div id="panel" role="dialog" aria-modal="true" tabindex="-1"></div></div>
<div id="toast" role="status" aria-live="polite" hidden></div>
<input type="file" id="file" accept="image/*" class="sr" tabindex="-1" aria-hidden="true">

<script>
{
/* ---------- Hilfsfunktionen ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const nf0 = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 0});
const nf1 = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 1});
const nf2 = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 2});
const f0 = n => nf0.format(Math.round(+n || 0));
const f1 = n => nf1.format(Math.round((+n || 0) * 10) / 10);
const fi = n => n == null || n === '' || !Number.isFinite(+n) ? '' : String(Math.round(+n * 10) / 10).replace('.', ',');
const sg = n => (n > 0 ? '+' : n < 0 ? '−' : '±') + f0(Math.abs(n));
const sg2 = n => { const v = Math.round(n * 100) / 100; return (v > 0 ? '+' : v < 0 ? '−' : '±') + nf2.format(Math.abs(v)); };
const clone = o => JSON.parse(JSON.stringify(o));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function parseNum(x) {
  if (typeof x === 'number') return x;
  let s = String(x ?? '').trim().replace(/\s/g, '').replace('−', '-');
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
  return parseFloat(s.replace(',', '.'));
}
const num = (x, max = 1e6) => { const v = parseNum(x); return Number.isFinite(v) && v >= 0 ? Math.min(v, max) : 0; };
const snum = (x, lo, hi) => { const v = parseNum(x); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null; };
const sum = (a, f) => a.reduce((s, x) => s + (+(typeof f === 'function' ? f(x) : x[f]) || 0), 0);
const norm = s => String(s ?? '').toLowerCase().normalize('NFC').replace(/[„“”"'´`]/g, '').replace(/\s+/g, ' ').replace(/^[\s.,;:!?\-–]+|[\s.,;:!?\-–]+$/g, '').trim();
const slug = s => norm(s).replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
const cleanStr = (s, n = 80) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const cssq = s => String(s).replace(/["\\]/g, '\\$&');

/* ---------- Datum ---------- */
const pad = n => String(n).padStart(2, '0');
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayKey = () => keyOf(new Date());
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
const dow = k => (parseKey(k).getDay() + 6) % 7;
const daysBetween = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 864e5);
const DOW = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const DOWL = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const dfLong = new Intl.DateTimeFormat('de-DE', {weekday: 'long', day: 'numeric', month: 'long'});
const dfDay = new Intl.DateTimeFormat('de-DE', {weekday: 'short', day: 'numeric', month: 'short'});
const dfShort = new Intl.DateTimeFormat('de-DE', {day: 'numeric', month: 'short'});
const fmtDay = k => dfDay.format(parseKey(k));
const fmtShort = k => dfShort.format(parseKey(k));
function mealByTime(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60;
  return h >= 4.5 && h < 10.5 ? 'fr' : h >= 11 && h < 14.5 ? 'mi' : h >= 17.5 && h < 21.5 ? 'ab' : 'sn';
}

/* ---------- Fachliche Konstanten ---------- */
const PHASES = {
  cut:      {name: 'Diät',      sub: 'Definition: Fett verlieren, Muskeln halten', pct: -20, p: 2.2, f: 0.8, band: [-1.0, -0.5]},
  recomp:   {name: 'Recomp',    sub: 'Langsam Fett runter, Muskeln rauf',         pct: -5,  p: 2.2, f: 0.9, band: [-0.25, 0.05]},
  maintain: {name: 'Erhaltung', sub: 'Gewicht halten',                             pct: 0,   p: 1.8, f: 1.0, band: [-0.15, 0.15]},
  lean:     {name: 'Lean Bulk', sub: 'Sauberer Aufbau mit kleinem Plus',           pct: 10,  p: 2.0, f: 1.0, band: [0.25, 0.5]},
  bulk:     {name: 'Bulk',      sub: 'Massephase mit größerem Plus',               pct: 15,  p: 1.8, f: 1.0, band: [0.5, 1.0]},
};
const NEAT = [
  {f: 1.25, st: 4000,  t: 'Überwiegend sitzend', s: 'Büro, Homeoffice, viel Auto (ca. 4.000 Schritte)'},
  {f: 1.4,  st: 8000,  t: 'Leicht aktiv',        s: 'Büro, aber viel zu Fuß (ca. 8.000 Schritte)'},
  {f: 1.55, st: 11000, t: 'Viel auf den Beinen', s: 'Verkauf, Pflege, Gastro (ca. 11.000 Schritte)'},
  {f: 1.75, st: 13000, t: 'Körperliche Arbeit',  s: 'Bau, Lager, Handwerk (ca. 13.000 Schritte)'},
];
const SPORT = {
  'kraft-gk':    {t: 'Krafttraining Ganzkörper', sh: 'Kraft Ganzkörper', g: 'kraft', met: [4, 5, 6]},
  'kraft-push':  {t: 'Krafttraining Push', sh: 'Kraft Push', g: 'kraft', met: [3.8, 4.8, 5.8], d: 'Brust, Schultern, Trizeps'},
  'kraft-pull':  {t: 'Krafttraining Pull', sh: 'Kraft Pull', g: 'kraft', met: [3.8, 4.8, 5.8], d: 'Rücken, Bizeps'},
  'kraft-beine': {t: 'Krafttraining Beine', sh: 'Kraft Beine', g: 'kraft', met: [4.5, 5.5, 6.5], d: 'Beine, Po'},
  'kraft-ok':    {t: 'Krafttraining Oberkörper', sh: 'Kraft Oberkörper', g: 'kraft', met: [3.8, 4.8, 5.8]},
  'kraft-arme':  {t: 'Krafttraining Arme & Schultern', sh: 'Kraft Arme', g: 'kraft', met: [3.5, 4.2, 5]},
  lauf:      {t: 'Laufen', g: 'cardio', met: [8.3, 9.8, 11.5], i: ['ca. 8 km/h', 'ca. 10 km/h', 'ca. 12 km/h']},
  rad:       {t: 'Radfahren', g: 'cardio', met: [5.8, 8, 10], i: ['gemütlich', 'zügig', 'sportlich']},
  spinning:  {t: 'Indoor-Cycling', g: 'cardio', met: [6.8, 8.5, 10.5]},
  schwimm:   {t: 'Schwimmen', g: 'cardio', met: [5.8, 7, 9.8]},
  rudern:    {t: 'Rudern', g: 'cardio', met: [4.8, 7, 8.5]},
  cross:     {t: 'Crosstrainer', g: 'cardio', met: [5, 7, 9]},
  hiit:      {t: 'HIIT / Crossfit', g: 'cardio', met: [6, 8, 10]},
  fussball:  {t: 'Fußball', g: 'sport', met: [7, 8, 10]},
  ballsport: {t: 'Ballsport', g: 'sport', met: [6, 7.5, 9], d: 'Basketball, Handball, Volleyball'},
  tennis:    {t: 'Tennis / Padel', g: 'sport', met: [5, 7, 8]},
  kampf:     {t: 'Kampfsport / Boxen', g: 'sport', met: [6, 9, 11]},
  klettern:  {t: 'Klettern / Bouldern', g: 'sport', met: [5.8, 7.5, 8]},
  wandern:   {t: 'Wandern', g: 'sport', met: [5.3, 6, 7.8]},
  yoga:      {t: 'Yoga / Mobility', g: 'other', met: [2.5, 3, 4]},
  gehen:     {t: 'Spazieren gehen', g: 'other', met: [3, 3.5, 4.3]},
  sonst:     {t: 'Sonstiges', g: 'other', met: [4, 5.5, 7]},
};
const GROUPS = [['kraft', 'Krafttraining'], ['cardio', 'Ausdauer'], ['sport', 'Sport & Spiel'], ['other', 'Sonstiges']];
const INT = ['Locker', 'Normal', 'Hart'];
const KRAFT_INT = 'Locker: Technik, lange Pausen · Normal: typisches Training · Hart: schwere Sätze, kurze Pausen';
const STEP_K = 0.0004;
const coverKey = a => SPORT[a]?.g === 'kraft' ? 'kraft' : a;
const actKcal = (a, int, min, w) => Math.round(((SPORT[a] || SPORT.sonst).met[int ?? 1] - 1) * w * (+min || 0) / 60);
const actName = a => (SPORT[a] || SPORT.sonst).t;
const actLabel = p => `${SPORT[p.a]?.sh || actName(p.a)} · ${f0(p.min)} min${p.int === 0 ? ' · locker' : p.int === 2 ? ' · hart' : ''}`;
const spN = x => ({...x, a: SPORT[x.a] ? x.a : (x.main ? 'kraft-gk' : 'sonst'), int: [0, 1, 2].includes(x.int) ? x.int : 1, min: +x.min || 0, kcal: Math.round(+x.kcal || 0)});
const MEALS = [['fr', 'Frühstück'], ['mi', 'Mittag'], ['ab', 'Abend'], ['sn', 'Snacks']];
const MEAL = Object.fromEntries(MEALS);
const UNITS = {g: 'g', gr: 'g', gramm: 'g', kg: 'kg', ml: 'ml', l: 'l', liter: 'l', el: 'el', 'esslöffel': 'el', tl: 'tl', 'teelöffel': 'tl', 'stück': 'stück', stueck: 'stück', stk: 'stück', st: 'stück', scheibe: 'scheibe', scheiben: 'scheibe', portion: 'portion', portionen: 'portion', becher: 'becher', dose: 'dose', dosen: 'dose', glas: 'glas', 'gläser': 'glas', tasse: 'tasse', tassen: 'tasse', packung: 'packung', packungen: 'packung', pck: 'packung', handvoll: 'handvoll', riegel: 'riegel', 'messlöffel': 'messlöffel', scoop: 'messlöffel', scoops: 'messlöffel', kugel: 'kugel', kugeln: 'kugel', stange: 'stange', stangen: 'stange'};
const UNIT_OK = new Set(['g', 'ml', 'stück', 'scheibe', 'el', 'tl', 'portion', 'becher', 'glas', 'tasse', 'packung', 'dose', 'handvoll', 'riegel', 'messlöffel', 'kugel', 'stange']);
const UL = {g: ['g', 'g'], ml: ['ml', 'ml'], 'stück': ['Stück', 'Stück'], scheibe: ['Scheibe', 'Scheiben'], el: ['EL', 'EL'], tl: ['TL', 'TL'], portion: ['Portion', 'Portionen'], becher: ['Becher', 'Becher'], glas: ['Glas', 'Gläser'], tasse: ['Tasse', 'Tassen'], packung: ['Packung', 'Packungen'], dose: ['Dose', 'Dosen'], handvoll: ['Handvoll', 'Handvoll'], riegel: ['Riegel', 'Riegel'], 'messlöffel': ['Messlöffel', 'Messlöffel'], kugel: ['Kugel', 'Kugeln'], stange: ['Stange', 'Stangen']};
const WORDNUM = {ein: 1, eine: 1, einen: 1, einem: 1, einer: 1, eins: 1, zwei: 2, drei: 3, vier: 4, 'fünf': 5, sechs: 6, halb: .5, halbe: .5, halben: .5, halber: .5, halbes: .5};
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const UNIT_ALT = Object.keys(UNITS).sort((a, b) => b.length - a.length).map(reEsc).join('|');
const NUM_ALT = '\\d+(?:[.,]\\d+)?|\\d+\\/\\d+|½|' + Object.keys(WORDNUM).sort((a, b) => b.length - a.length).join('|');
const RE_A = new RegExp(`^(${NUM_ALT})\\s*(${UNIT_ALT})?\\.?(?=\\s|$)\\s*(.*)$`, 'i');
const RE_B = new RegExp(`^(.+?)\\s+(${NUM_ALT})\\s*(${UNIT_ALT})?\\.?$`, 'i');
const RE_STEPS = /^(?:(\d{1,3}(?:[.\s]\d{3})+|\d+(?:[.,]\d+)?\s*k?)\s*(?:schritte|steps)|(?:schritte|steps)\s*:?\s*(\d{1,3}(?:[.\s]\d{3})+|\d+))$/i;
const SRC = {ki: 'Claude', web: 'Websuche', label: 'Etikett', manual: 'Manuell', recipe: 'Rezept', cache: 'Gemerkt'};

const I = {
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  dumb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg>',
  vid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="3.5"/><path d="M10.2 9.3v5.4l4.6-2.7z" fill="currentColor"/></svg>',
};

/* ---------- Übungs-Animationen: Figur, Geräte, Übungen ---------- */
const FIG = {tor: 52, neck: 15, hr: 10, ua: 28, fa: 26, th: 36, sh: 34, ft: 10, sw: 15, hw: 10};
const FL = 168;
const DEG = Math.PI / 180;
const dirv = a => [Math.cos(a * DEG), Math.sin(a * DEG)];
const atp = (p, len, a) => [p[0] + len * Math.cos(a * DEG), p[1] + len * Math.sin(a * DEG)];
const addv = (p, v, s = 1) => [p[0] + v[0] * s, p[1] + v[1] * s];
const angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / DEG;
const lerpN = (a, b, t) => a + (b - a) * t;
function mixP(A, B, t) {
  if (typeof A === 'number' && typeof B === 'number') return lerpN(A, B, t);
  if (Array.isArray(A) && Array.isArray(B) && A.length === B.length) return A.map((x, i) => mixP(x, B[i], t));
  if (A && B && typeof A === 'object' && typeof B === 'object' && !Array.isArray(A) && !Array.isArray(B)) {
    const o = {};
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) o[k] = k in A && k in B ? mixP(A[k], B[k], t) : (k in A ? A[k] : B[k]);
    return o;
  }
  return t < 0.5 ? A : B;
}
function ik2(A, T, l1, l2, bend) {
  const dx = T[0] - A[0], dy = T[1] - A[1];
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.5), l1 + l2 - 0.05);
  const base = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return [[A[0] + l1 * Math.cos(base + bend * c), A[1] + l1 * Math.sin(base + bend * c)], [A[0] + d * Math.cos(base), A[1] + d * Math.sin(base)]];
}
function solveFig(p, view) {
  const t = p.t, d = dirv(t), n = [-d[1], d[0]], H = p.hip, S0 = addv(H, d, FIG.tor * (p.tl ?? 1));
  const k = {view, H, d, n, t};
  if (view === 'front') {
    const up = p.sy || 0;
    k.S = addv(S0, d, up * 0.5);
    k.SR = addv(addv(S0, n, FIG.sw), d, up); k.SL = addv(addv(S0, n, -FIG.sw), d, up);
    k.HR = addv(H, n, FIG.hw); k.HL = addv(H, n, -FIG.hw);
  } else { k.S = S0; k.SR = S0; k.SL = addv(S0, [-1.5, -1]); k.HR = H; k.HL = addv(H, [-1.5, -0.5]); }
  const ha = p.h ?? t, hd = dirv(ha), hn = [-hd[1], hd[0]];
  k.N = addv(k.S, hd, FIG.neck * (p.nk ?? 1)); k.hd = hd; k.hn = hn; k.ha = ha;
  const tgt = s => s.hd ? addv(addv(k.N, hd, s.hd[0]), hn, s.hd[1]) : s.to;
  const limb = (base, s, l1, l2, defB) => {
    if (Array.isArray(s)) { const m = atp(base, l1 * (s[2] ?? 1), s[0]); return [base, m, atp(m, l2 * (s[3] ?? 1), s[1])]; }
    if (s.rel) { const a1 = t + s.rel[0], m = atp(base, l1, a1); return [base, m, atp(m, l2, a1 + s.rel[1])]; }
    const [m, e] = ik2(base, tgt(s), l1, l2, s.b ?? defB); return [base, m, e];
  };
  const refl = q => { const v = [q[0] - H[0], q[1] - H[1]], dt = v[0] * d[0] + v[1] * d[1]; return [H[0] + 2 * dt * d[0] - v[0], H[1] + 2 * dt * d[1] - v[1]]; };
  const mir = s => {
    if (!s) return s;
    if (Array.isArray(s)) return [2 * t - s[0], 2 * t - s[1], s[2], s[3]];
    if (s.hd) return {...s, hd: [s.hd[0], -s.hd[1]], b: -(s.b ?? 1)};
    if (s.to) return {...s, to: refl(s.to), b: -(s.b ?? 1)};
    return s;
  };
  const aR = p.aR || [90, 90], lR = p.lR || [90, 90];
  const aL = p.aL || (view === 'front' ? mir(aR) : aR), lL = p.lL || (view === 'front' ? mir(lR) : lR);
  k.armR = limb(k.SR, aR, FIG.ua, FIG.fa, 1); k.armL = limb(k.SL, aL, FIG.ua, FIG.fa, view === 'front' ? -1 : 1);
  k.legR = limb(k.HR, lR, FIG.th * (p.lsc?.[0] ?? 1), FIG.sh * (p.lsc?.[1] ?? 1), -1); k.legL = limb(k.HL, lL, FIG.th * (p.lsc?.[0] ?? 1), FIG.sh * (p.lsc?.[1] ?? 1), view === 'front' ? 1 : -1);
  k.footR = p.fR; k.footL = p.fL ?? p.fR;
  return k;
}
const fx = n => Math.round(n * 10) / 10;
const ln = (a, b, c, w) => `<line x1="${fx(a[0])}" y1="${fx(a[1])}" x2="${fx(b[0])}" y2="${fx(b[1])}" class="${c}"${w ? ` stroke-width="${w}"` : ''}/>`;
const ci = (p, r, c) => `<circle cx="${fx(p[0])}" cy="${fx(p[1])}" r="${r}" class="${c}"/>`;
function figSVG(k, ex) {
  const hl = new Set(ex.hl || []), out = [], side = k.view !== 'front';
  const limbS = (L, c, w1, w2, foot, isLeg) => {
    out.push(ln(L[0], L[1], c, w1), ln(L[1], L[2], c, w2));
    if (isLeg) {
      if (side) { const fa = foot ?? (angOf(L[1], L[2]) - 90); out.push(ln(L[2], atp(L[2], FIG.ft, fa), c, 6)); }
      else out.push(ci(L[2], 4.5, c.replace('b', 'bf')));
    }
  };
  const armHL = (L, near) => {
    const u = dirv(angOf(L[0], L[1])), bn = [u[1], -u[0]];
    const a = addv(L[0], u, 5), b = addv(L[1], u, -3);
    if (hl.has('bi')) out.push(ln(addv(a, bn, side ? 3 : 0), addv(b, bn, side ? 3 : 0), 'hl', side ? 5.5 : 7));
    if (hl.has('tri')) out.push(ln(addv(a, bn, side ? -3 : 0), addv(b, bn, side ? -3 : 0), 'hl', side ? 5.5 : 7));
    if (hl.has('fa')) out.push(ln(addv(L[1], dirv(angOf(L[1], L[2])), 2), addv(L[2], dirv(angOf(L[1], L[2])), -3), 'hl', 6));
    if (hl.has('delt') && (near || !side)) out.push(ci(L[0], 6.5, 'hl'));
  };
  const H = k.H, S = k.S, d = k.d, n = k.n, len = Math.hypot(S[0] - H[0], S[1] - H[1]) || 1;
  const P = (along, perp) => addv(addv(H, d, along), n, perp);
  dyn(k, ex, out, 'back');
  if (side) {
    limbS(k.legL, 'b far', 11, 9.5, k.footL, true);
    limbS(k.armL, 'b far', 9, 8, null, false);
    if (hl.has('bi') || hl.has('tri') || hl.has('fa')) armHL(k.armL, false);
    dyn(k, ex, out, 'far');
    out.push(ln(H, S, 'b', 17));
    if (hl.has('chest')) out.push(ln(P(len * 0.52, 5.5), P(len - 4, 5.5), 'hl', 7));
    if (hl.has('abs')) out.push(ln(P(5, 5.5), P(len * 0.5, 5.5), 'hl', 7));
    if (hl.has('obl')) out.push(ln(P(6, 1), P(len * 0.5, 1), 'hl', 6));
    if (hl.has('back') || hl.has('lat')) out.push(ln(P(len * 0.42, -5.5), P(len - 4, -5.5), 'hl', 7));
    if (hl.has('low')) out.push(ln(P(4, -5.5), P(len * 0.42, -5.5), 'hl', 7));
    limbS(k.legR, 'b', 12, 10.5, k.footR, true);
    out.push(ln(S, k.N, hl.has('neck') ? 'hl' : 'b', 7));
    if (hl.has('trap')) out.push(ln(addv(S, n, -3), addv(addv(k.N, k.hd, -6), k.hn, -3.5), 'hl', 6));
    out.push(ci(k.N, FIG.hr, 'b head'));
    limbS(k.armR, 'b', 10, 9, null, false);
    armHL(k.armR, true);
  } else {
    limbS(k.legL, 'b', 12, 10.5, null, true); limbS(k.legR, 'b', 12, 10.5, null, true);
    const SR = k.SR, SL = k.SL, HR = k.HR, HL = k.HL;
    out.push(`<polygon points="${[SR, SL, HL, HR].map(q => fx(q[0]) + ',' + fx(q[1])).join(' ')}" class="b torso"/>`);
    out.push(ln(S, k.N, hl.has('neck') ? 'hl' : 'b', 8));
    if (hl.has('trap')) { const nb = addv(S, k.hd, 3); out.push(ln(addv(nb, n, 3), addv(SR, d, 1), 'hl', 6), ln(addv(nb, n, -3), addv(SL, d, 1), 'hl', 6)); }
    if (hl.has('chest')) out.push(ln(P(len - 9, 3), P(len - 7, 11), 'hl', 9), ln(P(len - 9, -3), P(len - 7, -11), 'hl', 9));
    if (hl.has('abs')) out.push(ln(P(6, 0), P(len * 0.55, 0), 'hl', 9));
    if (hl.has('obl')) out.push(ln(P(7, 9.5), P(len * 0.5, 11), 'hl', 5), ln(P(7, -9.5), P(len * 0.5, -11), 'hl', 5));
    if (hl.has('lat')) out.push(ln(P(len - 11, 12.5), P(len * 0.42, 10.5), 'hl', 5), ln(P(len - 11, -12.5), P(len * 0.42, -10.5), 'hl', 5));
    if (hl.has('back')) out.push(ln(P(len - 5, 0), P(len * 0.45, 0), 'hl', 10));
    if (hl.has('low')) out.push(ln(P(4, 0), P(len * 0.35, 0), 'hl', 9));
    out.push(ci(k.N, FIG.hr, 'b head'));
    limbS(k.armL, 'b', 10, 9, null, false); limbS(k.armR, 'b', 10, 9, null, false);
    armHL(k.armL, true); armHL(k.armR, true);
  }
  dyn(k, ex, out, 'front');
  return out.join('');
}
function dyn(k, ex, out, layer) {
  const side = k.view !== 'front';
  for (const q of ex.dyn || []) {
    const hands = q.h === 'R' ? [k.armR[2]] : q.h === 'L' ? [k.armL[2]] : [k.armR[2], k.armL[2]];
    const mid = [(k.armR[2][0] + k.armL[2][0]) / 2, (k.armR[2][1] + k.armL[2][1]) / 2];
    const lay = q.layer || (q.k === 'cable' || q.k === 'towel' || q.k === 'rope' ? 'back' : 'front');
    if (q.k === 'db') {
      if (side) {
        if (layer === 'far' && q.h !== 'R') out.push(ci(k.armL[2], 6.5, 'eq far'));
        if (layer === 'front') { out.push(ci(k.armR[2], 6.8, 'eq'), ci(k.armR[2], 2.6, 'eqi')); }
      } else if (layer === 'front') for (const hp of hands) { const a = angOf(k.armR[1], k.armR[2]); out.push(ln(addv(hp, [-8, 0]), addv(hp, [8, 0]), 'eq2', 3), ln(addv(hp, [-8, -4.5]), addv(hp, [-8, 4.5]), 'eq', 5.5), ln(addv(hp, [8, -4.5]), addv(hp, [8, 4.5]), 'eq', 5.5)); void a; }
      continue;
    }
    if (q.k === 'db1') { if (layer === 'front') { const hp = q.h === 'L' ? k.armL[2] : k.armR[2]; out.push(side ? ci(hp, 7.5, 'eq') + ci(hp, 2.8, 'eqi') : ln(addv(hp, [-8, 0]), addv(hp, [8, 0]), 'eq2', 3) + ln(addv(hp, [-8, -4.5]), addv(hp, [-8, 4.5]), 'eq', 5.5) + ln(addv(hp, [8, -4.5]), addv(hp, [8, 4.5]), 'eq', 5.5)); } continue; }
    if (q.k === 'bb') {
      if (layer !== 'front') continue;
      if (side) { const r = q.r || 12; out.push(ci(k.armR[2], r, 'eq plate'), ci(k.armR[2], 2.8, 'eqi')); }
      else { const a = k.armL[2], b = k.armR[2], u = dirv(angOf(a, b)); const e1 = addv(a, u, -22), e2 = addv(b, u, 22); out.push(ln(e1, e2, 'eq2', 3), ln(addv(e1, [0, -9]), addv(e1, [0, 9]), 'eq', 5), ln(addv(e2, [0, -9]), addv(e2, [0, 9]), 'eq', 5)); }
      continue;
    }
    if (q.k === 'bar') { if (layer === 'front') { const a = k.armL[2], b = k.armR[2], u = dirv(angOf(a, b)); out.push(ln(addv(a, u, -10), addv(b, u, 10), 'eq2', 3.5)); } continue; }
    if (q.k === 'cable') {
      if (layer !== lay) continue;
      const end = q.h === 'mid' ? mid : (q.h === 'L' ? k.armL[2] : k.armR[2]);
      out.push(ln(q.from, end, 'cab', 1.6));
      if (q.h === 'both') out.push(ln(q.from, k.armL[2], 'cab', 1.6));
      continue;
    }
    if (q.k === 'rope') { if (layer !== 'front') continue; const p0 = q.at ? q.at(k) : mid; out.push(ln(q.from, p0, 'cab', 1.6), ci(p0, 2.5, 'eq2')); continue; }
    if (q.k === 'towel') { if (layer !== 'back') continue; const f = q.to === 'feet' ? [k.legR[2], k.legL[2]] : [q.to, q.to]; out.push(ln(k.armR[2], f[0], 'twl', 3)); if (!side || q.both) out.push(ln(k.armL[2], f[1], 'twl', 3)); continue; }
    if (q.k === 'roller') { if (layer === 'front') out.push(ci(k.armR[2], 8, 'eq'), ci(k.armR[2], 2.5, 'eqi')); continue; }
    if (q.k === 'plate') { if (layer === 'front') { const c = addv(k.N, k.hn, (q.side || 1) * 12); out.push(ci(c, 7, 'eq plate'), ci(c, 2, 'eqi')); } continue; }
    if (q.k === 'press') { if (layer === 'front') { const c = q.at(k); out.push(ci(c, 3.2, 'push')); } continue; }
  }
}
/* Geräte, die sich nicht bewegen */
const pr = {
  bench: (x1, x2, y) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="7" rx="2" class="eq"/><line x1="${x1 + 9}" y1="${y + 7}" x2="${x1 + 9}" y2="${FL}" class="eq2" stroke-width="4"/><line x1="${x2 - 9}" y1="${y + 7}" x2="${x2 - 9}" y2="${FL}" class="eq2" stroke-width="4"/>`,
  back: (a, b, w = 7) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="eq" stroke-width="${w}"/>`,
  tower: (x, py) => `<line x1="${x}" y1="6" x2="${x}" y2="${FL}" class="eq2" stroke-width="5"/><circle cx="${x + (x > 120 ? -5 : 5)}" cy="${py}" r="4" class="eq"/>`,
  pbar: (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="eq" stroke-width="4"/><line x1="${x1 + 4}" y1="${y}" x2="${x1 + 4}" y2="${y - 8}" class="eq2" stroke-width="3"/><line x1="${x2 - 4}" y1="${y}" x2="${x2 - 4}" y2="${y - 8}" class="eq2" stroke-width="3"/>`,
  dip: (x1, x2, y, post) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="eq" stroke-width="5"/><line x1="${post}" y1="${y}" x2="${post}" y2="${FL}" class="eq2" stroke-width="4"/>`,
  mat: (x1, x2) => `<rect x="${x1}" y="${FL - 3}" width="${x2 - x1}" height="4" rx="2" class="mat"/>`,
  box: (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="${FL - y}" rx="2" class="eq2 boxp"/>`,
  table: (x1, x2, y, l1, l2) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="6" rx="1.5" class="eq"/><line x1="${l1}" y1="${y + 6}" x2="${l1}" y2="${FL}" class="eq2" stroke-width="4"/><line x1="${l2}" y1="${y + 6}" x2="${l2}" y2="${FL}" class="eq2" stroke-width="4"/>`,
  wall: x => `<rect x="${x}" y="0" width="8" height="${FL}" class="eq2 boxp"/>`,
  post: x => `<line x1="${x}" y1="0" x2="${x}" y2="${FL}" class="eq" stroke-width="7"/>`,
  pad: (a, b) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="eq" stroke-width="7"/>`,
  seatF: (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="7" rx="2" class="eq"/><line x1="${x + w / 2}" y1="${y + 7}" x2="${x + w / 2}" y2="${FL}" class="eq2" stroke-width="5"/>`,
  backF: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" class="eq2 boxp"/>`,
  matTop: () => `<rect x="62" y="2" width="116" height="176" rx="10" class="mat"/>`,
};
/* Haltungs-Bausteine */
const stS = o => Object.assign({hip: [112, 96], t: -90, lR: [90, 90], lL: [91, 89.5], aR: [90, 90]}, o);
const stF = o => Object.assign({hip: [120, 96], t: -90, lR: [86, 92], aR: [84, 90]}, o);
const supB = (y, o) => Object.assign({hip: [140, y], t: 180, h: 182, lR: {to: [182, 165], b: -1}, lL: {to: [180, 165.5], b: -1}}, o);
function plankP(toe, beta, o) { const dv = dirv(beta); return Object.assign({hip: addv(toe, dv, FIG.th + FIG.sh), t: beta, lR: {to: toe, b: 1}, fR: 160}, o); }

/* Die Übungen. parts: Partien, die getroffen werden; eq: gym = Studio, home = Zuhause mit Kurzhanteln, body = ohne Geräte */
const EX = [
/* ===== Rücken ===== */
{id: 'klimmzug', n: 'Klimmzug', parts: ['ruecken.lat', 'ruecken.ob'], eq: ['gym'], view: 'front', hl: ['lat', 'bi'], nofloor: true,
  props: pr.pbar(60, 180, 8),
  f: [stF({hip: [120, 116], aR: {to: [143, 10], b: 1}, lR: [87, 91]}), stF({hip: [120, 82], aR: {to: [143, 10], b: 1}, lR: [80, 100]})],
  reps: '3–4 × 6–10', cues: ['Hände etwas weiter als schulterbreit, Obergriff', 'Brust zur Stange ziehen, Ellbogen Richtung Hüfte', 'Kontrolliert ganz ablassen'], alt: 'Zu schwer? Mit Gummiband oder an der Klimmzug-Maschine.'},
{id: 'latzug', n: 'Latzug zur Brust', parts: ['ruecken.lat'], eq: ['gym'], view: 'front', hl: ['lat'],
  props: pr.seatF(98, 128, 44) + `<line x1="120" y1="0" x2="120" y2="6" class="eq2" stroke-width="4"/>`,
  dyn: [{k: 'bar'}, {k: 'cable', from: [120, 4], h: 'mid'}],
  f: [{hip: [120, 122], t: -90, lsc: [0.32, 1], lR: [80, 92], aR: {to: [146, 20], b: 1}}, {hip: [120, 122], t: -95, lsc: [0.32, 1], lR: [80, 92], aR: {to: [150, 68], b: 1}}],
  reps: '3–4 × 8–12', cues: ['Stange weit greifen, Brust raus', 'Zur oberen Brust ziehen, Schulterblätter nach unten', 'Langsam nach oben führen, nicht mit Schwung'], },
{id: 'kabelrudern', n: 'Kabelrudern sitzend', parts: ['ruecken.ob', 'ruecken.lat'], eq: ['gym'], view: 'side', hl: ['back', 'bi'],
  props: pr.tower(196, 112) + `<rect x="30" y="134" width="74" height="8" rx="2" class="eq"/><line x1="160" y1="120" x2="160" y2="${FL}" class="eq" stroke-width="6"/>`,
  dyn: [{k: 'cable', from: [191, 112], h: 'mid'}],
  f: [{hip: [76, 128], t: -68, h: -60, lR: {to: [154, 142], b: -1}, aR: {to: [146, 104], b: -1}}, {hip: [76, 128], t: -96, h: -88, lR: {to: [154, 142], b: -1}, aR: {to: [104, 104], b: -1}}],
  reps: '3–4 × 8–12', cues: ['Aufrecht sitzen, leichte Kniebeuge', 'Griff zum Bauchnabel ziehen, Schulterblätter zusammen', 'Oberkörper bleibt ruhig, kein Zurückwerfen'], },
{id: 'hyperext', n: 'Hyperextension', parts: ['ruecken.ur'], eq: ['gym'], view: 'side', hl: ['low'],
  props: `<line x1="40" y1="${FL}" x2="128" y2="88" class="eq2" stroke-width="6"/><circle cx="114" cy="108" r="8" class="eq"/><circle cx="68" cy="158" r="6.5" class="eq"/>`,
  f: [{hip: [120, 100], t: 82, h: 86, lR: {to: [66, 150], b: 1}, aR: {rel: [165, -150]}}, {hip: [120, 100], t: -42, h: -40, lR: {to: [66, 150], b: 1}, aR: {rel: [165, -150]}}],
  reps: '3 × 12–15', cues: ['Hüfte knapp vor dem Polster', 'Mit geradem Rücken absenken', 'Nur bis zur Linie mit den Beinen hochkommen, nicht überstrecken'], },
{id: 'kh-rudern', n: 'Einarmiges Kurzhantelrudern', parts: ['ruecken.ob', 'ruecken.lat'], eq: ['gym', 'home'], view: 'side', hl: ['back', 'lat'],
  props: pr.bench(34, 160, 131), dyn: [{k: 'db1'}],
  f: [{hip: [88, 95], t: -15, h: -5, lL: {to: [58, 128], b: 1}, lR: {to: [104, 166], b: -1}, aL: {to: [140, 130], b: 1}, aR: [92, 90]}, {hip: [88, 95], t: -15, h: -5, lL: {to: [58, 128], b: 1}, lR: {to: [104, 166], b: -1}, aL: {to: [140, 130], b: 1}, aR: {to: [116, 104], b: -1}}],
  reps: '3 × 8–12 pro Seite', cues: ['Knie und Hand auf der Bank, Rücken gerade', 'Hantel Richtung Hüfte ziehen, Ellbogen eng', 'Unten kurz dehnen, dann wieder hoch'], },
{id: 'kh-pullover', n: 'Kurzhantel-Pullover', parts: ['ruecken.lat'], eq: ['gym', 'home'], view: 'side', hl: ['lat', 'chest'],
  props: pr.bench(62, 162, 131), dyn: [{k: 'db1'}],
  f: [supB(122, {aR: {to: [42, 134], b: -1}}), supB(122, {aR: {to: [94, 72], b: -1}})],
  reps: '3 × 10–12', cues: ['Quer oder längs auf der Bank, Hantel mit beiden Händen', 'Mit leicht gebeugten Armen hinter den Kopf absenken', 'In einem Bogen zurück über die Brust führen'], },
{id: 'superman', n: 'Superman', parts: ['ruecken.ur'], eq: ['home', 'body'], view: 'side', hl: ['low', 'back'],
  props: pr.mat(28, 228),
  f: [{hip: [108, 158], t: 0, h: 4, aR: [0, 0], lR: [180, 180], fR: 90}, {hip: [108, 158], t: -9, h: -14, aR: [-13, -13], lR: [189, 189], fR: 98}],
  reps: '3 × 12–15 (2 s halten)', cues: ['Bauchlage, Arme nach vorn gestreckt', 'Arme, Brust und Beine gleichzeitig leicht anheben', 'Blick zum Boden, Nacken lang'], },
{id: 'tischrudern', n: 'Tischrudern', parts: ['ruecken.ob', 'ruecken.lat'], eq: ['body'], view: 'side', hl: ['back', 'lat'],
  props: pr.table(14, 98, 92, 22, 62),
  f: [plankP([206, 164], 190, {h: 189, aR: {to: [94, 93], b: 1}, lR: {to: [206, 164], b: -1}, fR: -20}), plankP([206, 164], 199, {h: 199, aR: {to: [94, 93], b: 1}, lR: {to: [206, 164], b: -1}, fR: -20})],
  reps: '3 × 8–12', cues: ['Unter einen stabilen Tisch legen, Kante greifen', 'Körper gerade halten, Brust zur Tischkante ziehen', 'Langsam ablassen. Tisch vorher auf Stabilität prüfen'], },
{id: 'liegender-latzug', n: 'Liegender Latzug', parts: ['ruecken.lat'], eq: ['body'], view: 'front', hl: ['lat', 'back'], nofloor: true, top: true,
  props: pr.matTop(),
  f: [{hip: [120, 104], t: -90, lR: [88, 92], aR: [-62, -62]}, {hip: [120, 104], t: -90, lR: [88, 92], aR: [42, -42]}],
  reps: '3 × 12–15', cues: ['Bauchlage, Arme in Y-Form nach vorn, leicht abheben', 'Ellbogen kraftvoll zu den Rippen ziehen', 'Oben kurz halten, Schulterblätter zusammen'], note: 'von oben gesehen'},
{id: 'ytw', n: 'Y-T-W-Heben', parts: ['ruecken.ob', 'schulter.hinten'], eq: ['home', 'body'], view: 'front', hl: ['back', 'delt'], nofloor: true, top: true,
  props: pr.matTop(),
  f: [{hip: [120, 104], t: -90, lR: [88, 92], aR: [-58, -58]}, {hip: [120, 104], t: -90, lR: [88, 92], aR: [0, 0]}, {hip: [120, 104], t: -90, lR: [88, 92], aR: [40, -38]}],
  reps: '2–3 × 8 pro Buchstabe', cues: ['Bauchlage, Stirn auf einem Handtuch', 'Arme nacheinander als Y, T und W anheben', 'Daumen zeigen nach oben, langsam bewegen'], note: 'von oben gesehen'},

/* ===== Brust ===== */
{id: 'schraegbank', n: 'Schrägbankdrücken', parts: ['brust.oben'], eq: ['gym'], view: 'side', hl: ['chest', 'delt'],
  props: pr.back([150, 130], [84, 84]) + pr.bench(118, 166, 130), dyn: [{k: 'bb'}],
  f: [{hip: [138, 122], t: -145, h: -150, lR: {to: [182, 165], b: -1}, aR: {to: [106, 80], b: 1}}, {hip: [138, 122], t: -145, h: -150, lR: {to: [182, 165], b: -1}, aR: {to: [98, 40], b: 1}}],
  reps: '3–4 × 6–10', cues: ['Bank auf 30–45 Grad, Schulterblätter zusammen', 'Stange zur oberen Brust absenken', 'Senkrecht nach oben drücken'], },
{id: 'bankdruecken', n: 'Bankdrücken', parts: ['brust.mitte'], eq: ['gym'], view: 'side', hl: ['chest', 'tri'],
  props: pr.bench(62, 162, 131), dyn: [{k: 'bb'}],
  f: [supB(122, {aR: {to: [98, 103], b: 1}}), supB(122, {aR: {to: [92, 70], b: 1}})],
  reps: '3–4 × 6–10', cues: ['Füße fest am Boden, leichtes Hohlkreuz, Schulterblätter zusammen', 'Stange zur Brustmitte absenken, Ellbogen ca. 45 Grad', 'Kraftvoll hochdrücken, mit Partner sichern'], },
{id: 'kabel-flys', n: 'Butterfly am Kabelzug', parts: ['brust.mitte'], eq: ['gym'], view: 'front', hl: ['chest'],
  props: pr.tower(12, 30) + pr.tower(228, 30),
  dyn: [{k: 'cable', from: [17, 30], h: 'L'}, {k: 'cable', from: [223, 30], h: 'R'}],
  f: [stF({aR: {to: [192, 38], b: -1}}), stF({aR: {to: [125, 84], b: -1}})],
  reps: '3 × 10–15', cues: ['Leicht vorgebeugt, Arme leicht gebeugt', 'Hände in einem Bogen vor der Brust zusammenführen', 'Langsam öffnen, bis du die Dehnung spürst'], },
{id: 'dips', n: 'Dips', parts: ['brust.unten', 'trizeps.seit'], eq: ['gym'], view: 'side', hl: ['chest', 'tri'],
  props: pr.dip(96, 152, 86, 146),
  f: [{hip: [107, 86], t: -78, h: -76, lR: [100, 140], aR: {to: [122, 86], b: 1}}, {hip: [102, 118], t: -62, h: -55, lR: [108, 152], aR: {to: [122, 86], b: 1}}],
  reps: '3 × 6–12', cues: ['Oberkörper leicht nach vorn neigen', 'Absenken, bis die Oberarme etwa waagerecht sind', 'Kraftvoll hochdrücken, Schultern weg von den Ohren'], },
{id: 'kh-schraeg', n: 'Kurzhantel-Schrägbankdrücken', parts: ['brust.oben'], eq: ['gym', 'home'], view: 'side', hl: ['chest', 'delt'],
  props: pr.back([150, 130], [84, 84]) + pr.bench(118, 166, 130), dyn: [{k: 'db'}],
  f: [{hip: [138, 122], t: -145, h: -150, lR: {to: [182, 165], b: -1}, aR: {to: [108, 84], b: 1}}, {hip: [138, 122], t: -145, h: -150, lR: {to: [182, 165], b: -1}, aR: {to: [98, 40], b: 1}}],
  reps: '3 × 8–12', cues: ['Bank schräg stellen, zuhause geht auch eine stabile Lehne', 'Hanteln seitlich der oberen Brust absenken', 'Nach oben drücken, oben nicht zusammenschlagen'], },
{id: 'kh-flys', n: 'Kurzhantel-Fliegende', parts: ['brust.mitte'], eq: ['gym', 'home'], view: 'side', hl: ['chest'],
  props: pr.bench(62, 162, 120), dyn: [{k: 'db'}],
  f: [supB(111, {aR: {to: [100, 156], b: 1}}), supB(111, {aR: {to: [92, 60], b: 1}})],
  reps: '3 × 10–15', cues: ['Arme leicht gebeugt, Winkel bleibt gleich', 'Hanteln in einem weiten Bogen seitlich absenken', 'Über der Brust zusammenführen'], note: 'seitlich gesehen: die Arme öffnen sich zur Seite'},
{id: 'floor-press', n: 'Kurzhantel-Bodendrücken', parts: ['brust.mitte', 'trizeps.med'], eq: ['home'], view: 'side', hl: ['chest', 'tri'],
  props: pr.mat(40, 200), dyn: [{k: 'db'}],
  f: [supB(159, {hip: [128, 159], lR: {to: [168, 165], b: -1}, lL: {to: [166, 165.5], b: -1}, aR: {to: [84, 127], b: 1}}), supB(159, {hip: [128, 159], lR: {to: [168, 165], b: -1}, lL: {to: [166, 165.5], b: -1}, aR: {to: [80, 106], b: 1}})],
  reps: '3 × 8–12', cues: ['Rückenlage am Boden, Knie gebeugt', 'Ellbogen kurz auf dem Boden ablegen', 'Hanteln senkrecht über die Brust drücken'], },
{id: 'liegestuetz', n: 'Liegestütz', parts: ['brust.mitte'], eq: ['home', 'body'], view: 'side', hl: ['chest', 'tri'],
  props: '',
  f: [plankP([46, 164], -8, {h: -8, aR: {to: [160, 165], b: 1}}), plankP([46, 164], -25, {h: -25, aR: {to: [160, 165], b: 1}})],
  reps: '3 × 10–20', cues: ['Hände etwas weiter als schulterbreit', 'Körper bildet eine Linie, Bauch fest', 'Brust fast bis zum Boden, dann hochdrücken'], },
{id: 'decline-ls', n: 'Liegestütz mit erhöhten Füßen', parts: ['brust.oben'], eq: ['home', 'body'], view: 'side', hl: ['chest', 'delt'],
  props: pr.box(16, 136, 46),
  f: [plankP([40, 136], 6, {h: 6, aR: {to: [162, 165], b: 1}}), plankP([40, 136], -12, {h: -12, aR: {to: [162, 165], b: 1}})],
  reps: '3 × 8–15', cues: ['Füße auf Stuhl oder Bank, Hände am Boden', 'Körper gerade, Brust Richtung Boden', 'Trifft vor allem die obere Brust'], },
{id: 'incline-ls', n: 'Liegestütz mit erhöhten Händen', parts: ['brust.unten'], eq: ['home', 'body'], view: 'side', hl: ['chest'],
  props: pr.box(150, 124, 50),
  f: [plankP([80, 164], -31, {h: -31, aR: {to: [168, 124], b: 1}}), plankP([80, 164], -45, {h: -45, aR: {to: [168, 124], b: 1}})],
  reps: '3 × 10–20', cues: ['Hände auf Bank, Sofa oder Stuhl', 'Brust zur Kante führen, Körper gerade', 'Trifft vor allem die untere Brust'], },

/* ===== Bizeps ===== */
{id: 'lh-curl', n: 'Langhantel-Curl', parts: ['bizeps.lang', 'bizeps.kurz'], eq: ['gym'], view: 'side', hl: ['bi'],
  dyn: [{k: 'bb', r: 10}],
  f: [stS({aR: [92, 90]}), stS({aR: [86, -64]})],
  reps: '3 × 8–12', cues: ['Schulterbreiter Untergriff, Ellbogen am Körper', 'Stange ohne Schwung zur Schulter beugen', 'Langsam und vollständig ablassen'], },
{id: 'scott', n: 'Scottcurl', parts: ['bizeps.kurz'], eq: ['gym'], view: 'side', hl: ['bi'],
  props: pr.pad([117, 73], [142, 98]) + `<line x1="148" y1="100" x2="148" y2="${FL}" class="eq2" stroke-width="5"/>` + pr.seatF(76, 132, 40), dyn: [{k: 'bb', r: 9}],
  f: [{hip: [100, 128], t: -82, h: -76, lR: [4, 92], aR: [45, 26]}, {hip: [100, 128], t: -82, h: -76, lR: [4, 92], aR: [45, -76]}],
  reps: '3 × 10–12', cues: ['Oberarme flach auf dem Polster', 'Hantel kontrolliert hochbeugen', 'Unten nicht ganz durchstrecken, Spannung halten'], },
{id: 'bayesian', n: 'Kabel-Curl hinter dem Körper', parts: ['bizeps.lang'], eq: ['gym'], view: 'side', hl: ['bi'],
  props: pr.tower(18, 146), dyn: [{k: 'cable', from: [23, 146], h: 'R'}],
  f: [stS({hip: [118, 96], lR: [80, 94], lL: [100, 86], aR: [112, 122]}), stS({hip: [118, 96], lR: [80, 94], lL: [100, 86], aR: [110, -52]})],
  reps: '3 × 10–15 pro Arm', cues: ['Mit dem Rücken zum Kabelzug, Arm hinter dem Körper', 'Ellbogen bleibt hinten, nur der Unterarm bewegt sich', 'Dehnt den langen Kopf besonders stark'], },
{id: 'hammer', n: 'Hammercurl', parts: ['bizeps.brach'], eq: ['gym', 'home'], view: 'side', hl: ['bi', 'fa'],
  dyn: [{k: 'db'}],
  f: [stS({aR: [92, 90]}), stS({aR: [86, -66]})],
  reps: '3 × 10–12', cues: ['Neutraler Griff, Daumen zeigen nach oben', 'Ellbogen bleiben am Körper', 'Trifft Brachialis und Unterarm für dickere Arme'], },
{id: 'kh-curl', n: 'Kurzhantel-Curl mit Drehung', parts: ['bizeps.lang', 'bizeps.kurz'], eq: ['gym', 'home'], view: 'side', hl: ['bi'],
  dyn: [{k: 'db'}],
  f: [stS({aR: [92, 90]}), stS({aR: [84, -62]})],
  reps: '3 × 8–12', cues: ['Start mit Daumen nach vorn', 'Beim Hochbeugen Handfläche nach oben drehen', 'Oben kurz anspannen, langsam ablassen'], },
{id: 'schraeg-curl', n: 'Schrägbank-Curl', parts: ['bizeps.lang'], eq: ['gym', 'home'], view: 'side', hl: ['bi'],
  props: pr.back([150, 132], [86, 80]) + pr.bench(116, 168, 132), dyn: [{k: 'db'}],
  f: [{hip: [138, 124], t: -136, h: -118, lR: {to: [184, 165], b: -1}, aR: [96, 96]}, {hip: [138, 124], t: -136, h: -118, lR: {to: [184, 165], b: -1}, aR: [96, -70]}],
  reps: '3 × 10–12', cues: ['Rücken an der Schrägbank, Arme hängen hinter dem Körper', 'Ohne die Ellbogen nach vorn zu nehmen hochbeugen', 'Starke Dehnung unten für den langen Kopf'], },
{id: 'konz-curl', n: 'Konzentrationscurl', parts: ['bizeps.kurz'], eq: ['gym', 'home'], view: 'side', hl: ['bi'],
  props: pr.bench(50, 128, 134), dyn: [{k: 'db1'}],
  f: [{hip: [100, 127], t: -54, h: -40, lR: [2, 92], aR: [98, 92]}, {hip: [100, 127], t: -54, h: -40, lR: [2, 92], aR: [98, -58]}],
  reps: '3 × 10–12 pro Arm', cues: ['Sitzen, Ellbogen an der Innenseite des Oberschenkels', 'Hantel zur Schulter beugen, Oberarm bleibt still', 'Oben kurz fest anspannen'], },
{id: 'handtuch-curl', n: 'Handtuch-Curl', parts: ['bizeps.kurz', 'bizeps.lang'], eq: ['body'], view: 'side', hl: ['bi'],
  dyn: [{k: 'towel', to: 'feet'}],
  f: [stS({lR: [64, 96], aR: [88, 60]}), stS({lR: [64, 96], aR: [88, -54]})],
  reps: '3 × 8–12 pro Seite', cues: ['Handtuch unter den Fuß, Enden greifen', 'Mit dem Fuß dagegen drücken und hochbeugen', 'So stark drücken, dass jede Wiederholung schwer ist'], },
{id: 'tuer-curl', n: 'Türrahmen-Curl', parts: ['bizeps.brach', 'bizeps.kurz'], eq: ['body'], view: 'side', hl: ['bi', 'fa'],
  props: pr.post(152),
  f: [{hip: [119.8, 101.1], t: -112, h: -108, lR: {to: [146, 165], b: -1}, aR: {to: [149, 66], b: 1}}, {hip: [136.3, 96.7], t: -98, h: -94, lR: {to: [146, 165], b: -1}, aR: {to: [149, 60], b: 1}}],
  reps: '3 × 10–15 pro Arm', cues: ['Füße nah am Türrahmen, Rahmen auf Brusthöhe greifen', 'Nach hinten lehnen, Arm fast gestreckt', 'Körper per Bizeps zum Rahmen ziehen'], },
{id: 'tisch-untergriff', n: 'Tischrudern im Untergriff', parts: ['bizeps.lang', 'bizeps.kurz'], eq: ['body'], view: 'side', hl: ['bi', 'back'],
  props: pr.table(14, 98, 92, 22, 62),
  f: [plankP([206, 164], 190, {h: 189, aR: {to: [94, 93], b: 1}, lR: {to: [206, 164], b: -1}, fR: -20}), plankP([206, 164], 199, {h: 199, aR: {to: [94, 93], b: 1}, lR: {to: [206, 164], b: -1}, fR: -20})],
  reps: '3 × 8–12', cues: ['Wie Tischrudern, aber Handflächen zeigen zu dir', 'Ellbogen eng am Körper', 'Bizeps arbeitet hier stärker mit'], },

/* ===== Trizeps ===== */
{id: 'pushdown', n: 'Trizepsdrücken am Kabel', parts: ['trizeps.seit', 'trizeps.med'], eq: ['gym'], view: 'side', hl: ['tri'],
  props: pr.tower(200, 22), dyn: [{k: 'rope', from: [195, 22]}],
  f: [stS({hip: [128, 96], t: -84, h: -80, aR: [88, -22]}), stS({hip: [128, 96], t: -84, h: -80, aR: [92, 84]})],
  reps: '3 × 10–15', cues: ['Ellbogen fest an den Seiten', 'Seil nach unten drücken, unten auseinanderziehen', 'Langsam bis Brusthöhe zurück'], },
{id: 'kabel-overhead', n: 'Überkopf-Trizepsstrecken am Kabel', parts: ['trizeps.lang'], eq: ['gym'], view: 'side', hl: ['tri'], z: 0.84,
  props: pr.tower(14, 120), dyn: [{k: 'rope', from: [19, 120]}],
  f: [stS({hip: [118, 96], t: -80, h: -78, lR: [80, 94], lL: [100, 86], aR: [-100, 116]}), stS({hip: [118, 96], t: -80, h: -78, lR: [80, 94], lL: [100, 86], aR: [-100, -88]})],
  reps: '3 × 10–15', cues: ['Mit dem Rücken zum Kabel, Schrittstellung', 'Ellbogen zeigen nach vorn, bleiben neben dem Kopf', 'Arme über dem Kopf strecken, langsam zurück'], },
{id: 'eng-bank', n: 'Enges Bankdrücken', parts: ['trizeps.med', 'trizeps.seit'], eq: ['gym'], view: 'side', hl: ['tri', 'chest'],
  props: pr.bench(62, 162, 131), dyn: [{k: 'bb'}],
  f: [supB(122, {aR: {to: [102, 104], b: 1}}), supB(122, {aR: {to: [92, 70], b: 1}})],
  reps: '3 × 6–10', cues: ['Griff etwa schulterbreit', 'Ellbogen nah am Körper absenken', 'Zur unteren Brust führen, dann hochdrücken'], },
{id: 'stirndruecken', n: 'Stirndrücken', parts: ['trizeps.lang', 'trizeps.med'], eq: ['gym', 'home'], view: 'side', hl: ['tri'],
  props: pr.bench(62, 162, 120), dyn: [{k: 'bb', r: 9}],
  f: [supB(111, {aR: [-104, 166]}), supB(111, {aR: [-104, -96]})],
  reps: '3 × 8–12', cues: ['Oberarme leicht nach hinten geneigt und fix', 'Hantel zur Stirn oder hinter den Kopf absenken', 'Nur die Ellbogen bewegen sich. Zuhause mit Kurzhanteln'], },
{id: 'kh-overhead', n: 'Kurzhantel-Überkopfstrecken', parts: ['trizeps.lang'], eq: ['gym', 'home'], view: 'side', hl: ['tri'], z: 0.84,
  dyn: [{k: 'db1'}],
  f: [stS({aR: [-98, 116]}), stS({aR: [-98, -90]})],
  reps: '3 × 10–12', cues: ['Eine Hantel mit beiden Händen über dem Kopf', 'Hinter den Kopf absenken, Ellbogen zeigen nach vorn', 'Ganz strecken, Bauch fest'], },
{id: 'kickback', n: 'Kickbacks', parts: ['trizeps.seit'], eq: ['gym', 'home'], view: 'side', hl: ['tri'],
  dyn: [{k: 'db'}],
  f: [{hip: [94, 102], t: -22, h: -12, lR: {to: [112, 165], b: -1}, lL: {to: [108, 165.5], b: -1}, aR: [158, 92]}, {hip: [94, 102], t: -22, h: -12, lR: {to: [112, 165], b: -1}, lL: {to: [108, 165.5], b: -1}, aR: [158, 160]}],
  reps: '3 × 12–15', cues: ['Oberkörper vorgebeugt, Oberarm parallel zum Körper', 'Unterarm nach hinten strecken', 'Oben 1 Sekunde halten'], },
{id: 'stuhl-dips', n: 'Stuhl-Dips', parts: ['trizeps.seit'], eq: ['home', 'body'], view: 'side', hl: ['tri'],
  props: `<rect x="36" y="118" width="46" height="6" rx="2" class="eq"/><line x1="42" y1="124" x2="42" y2="${FL}" class="eq2" stroke-width="4"/><line x1="76" y1="124" x2="76" y2="${FL}" class="eq2" stroke-width="4"/><line x1="40" y1="118" x2="40" y2="78" class="eq2" stroke-width="4"/>`,
  f: [{hip: [95, 120], t: -95, h: -92, lR: {to: [142, 165], b: -1}, aR: {to: [79, 119], b: 1}}, {hip: [96, 148], t: -96, h: -90, lR: {to: [142, 165], b: -1}, aR: {to: [79, 119], b: 1}}],
  reps: '3 × 10–15', cues: ['Hände auf der Stuhlkante, Finger nach vorn', 'Körper nah am Stuhl absenken, bis die Oberarme waagerecht sind', 'Hochdrücken. Beine gestreckt macht es schwerer'], },
{id: 'diamond', n: 'Diamond-Liegestütz', parts: ['trizeps.med', 'trizeps.seit'], eq: ['home', 'body'], view: 'side', hl: ['tri', 'chest'],
  props: '',
  f: [plankP([46, 164], -8, {h: -8, aR: {to: [154, 165], b: 1}}), plankP([46, 164], -25, {h: -25, aR: {to: [154, 165], b: 1}})],
  reps: '3 × 8–15', cues: ['Hände unter der Brust, Daumen und Zeigefinger bilden eine Raute', 'Ellbogen eng am Körper beugen', 'Zu schwer? Auf den Knien starten'], },
{id: 'tisch-ext', n: 'Trizepsstrecken am Tisch', parts: ['trizeps.lang'], eq: ['body'], view: 'side', hl: ['tri'],
  props: pr.table(168, 236, 98, 176, 228),
  f: [plankP([62, 164], -36, {h: -36, aR: {to: [176, 99], b: 1}, lR: {to: [62, 164], b: 1}}), plankP([62, 164], -47, {h: -47, aR: {to: [176, 99], b: 1}, lR: {to: [62, 164], b: 1}})],
  reps: '3 × 8–12', cues: ['Hände auf eine stabile Tischkante, Körper schräg und gerade', 'Ellbogen beugen, Kopf unter die Kante', 'Nur aus dem Trizeps zurückdrücken'], },

/* ===== Schulter ===== */
{id: 'schulterdruecken', n: 'Schulterdrücken mit Kurzhanteln', parts: ['schulter.vorne', 'schulter.seit'], eq: ['gym', 'home'], view: 'front', hl: ['delt', 'tri'],
  props: pr.backF(102, 52, 36, 76) + pr.seatF(92, 126, 56), dyn: [{k: 'db'}],
  f: [{hip: [120, 122], t: -90, lsc: [0.32, 1], lR: [80, 92], aR: {to: [148, 66], b: 1}}, {hip: [120, 122], t: -90, lsc: [0.32, 1], lR: [80, 92], aR: {to: [129, 18], b: 1}}],
  reps: '3–4 × 8–12', cues: ['Aufrecht sitzen, Hanteln auf Schulterhöhe', 'Über den Kopf drücken, ohne die Ellbogen ganz zu blockieren', 'Bauch fest, kein Hohlkreuz'], },
{id: 'seitheben', n: 'Seitheben', parts: ['schulter.seit'], eq: ['gym', 'home'], view: 'front', hl: ['delt'],
  dyn: [{k: 'db'}],
  f: [stF({aR: [78, 84]}), stF({aR: [-4, 4]})],
  reps: '3 × 12–15', cues: ['Arme leicht gebeugt, Oberkörper minimal vor', 'Seitlich bis Schulterhöhe heben, Ellbogen führt', 'Langsam ablassen, leichtes Gewicht reicht'], },
{id: 'kabel-seitheben', n: 'Seitheben am Kabel', parts: ['schulter.seit'], eq: ['gym'], view: 'front', hl: ['delt'],
  props: pr.tower(14, 158), dyn: [{k: 'cable', from: [19, 158], h: 'R'}],
  f: [stF({hip: [128, 96], aR: [100, 100], aL: [104, 30]}), stF({hip: [128, 96], aR: [-3, 4], aL: [104, 30]})],
  reps: '3 × 12–15 pro Arm', cues: ['Seitlich zum Kabelzug, Kabel vor dem Körper', 'Arm seitlich bis Schulterhöhe heben', 'Gleichmäßige Spannung auch unten'], },
{id: 'face-pull', n: 'Face Pull', parts: ['schulter.hinten', 'ruecken.ob'], eq: ['gym'], view: 'side', hl: ['delt', 'back'],
  props: pr.tower(214, 40), dyn: [{k: 'rope', from: [209, 40]}],
  f: [stS({hip: [110, 96], lR: [84, 94], lL: [98, 86], aR: {to: [164, 42], b: -1}}), stS({hip: [110, 96], lR: [84, 94], lL: [98, 86], aR: {to: [118, 32], b: -1}})],
  reps: '3 × 12–15', cues: ['Seil auf Kopfhöhe, Daumen zeigen nach hinten', 'Zum Gesicht ziehen, Ellbogen hoch und weit', 'Hinten Schulterblätter zusammen, kurz halten'], },
{id: 'reverse-fly', n: 'Vorgebeugtes Seitheben', parts: ['schulter.hinten', 'ruecken.ob'], eq: ['gym', 'home'], view: 'front', hl: ['delt', 'back'],
  dyn: [{k: 'db'}],
  f: [{hip: [120, 98], t: -90, tl: 0.38, nk: 0.5, lR: [84, 96], aR: [88, 92]}, {hip: [120, 98], t: -90, tl: 0.38, nk: 0.5, lR: [84, 96], aR: [-6, 4]}],
  reps: '3 × 12–15', cues: ['Weit vorgebeugt, Rücken gerade', 'Arme seitlich hochführen, leicht gebeugt', 'Schulterblätter am Ende zusammenziehen'], note: 'von vorn gesehen, Oberkörper weit vorgebeugt'},
{id: 'frontheben', n: 'Frontheben', parts: ['schulter.vorne'], eq: ['gym', 'home'], view: 'side', hl: ['delt'],
  dyn: [{k: 'db'}],
  f: [stS({aR: [88, 88]}), stS({aR: [-4, -6]})],
  reps: '3 × 10–12', cues: ['Hanteln vor den Oberschenkeln', 'Gestreckt nach vorn bis Schulterhöhe heben', 'Kein Schwung aus dem Rücken'], },
{id: 'pike', n: 'Pike-Liegestütz', parts: ['schulter.vorne', 'schulter.seit'], eq: ['home', 'body'], view: 'side', hl: ['delt', 'tri'],
  props: '',
  f: [{hip: [118, 100], t: 35, h: 50, lR: {to: [82, 165], b: 1}, aR: {to: [184, 165], b: 1}, fR: 160}, {hip: [128, 110], t: 47, h: 62, lR: {to: [82, 165], b: 1}, aR: {to: [184, 165], b: 1}, fR: 160}],
  reps: '3 × 6–12', cues: ['Umgekehrtes V: Hüfte hoch, Hände schulterbreit', 'Kopf zwischen den Händen Richtung Boden', 'Zurückdrücken. Füße erhöht macht es schwerer'], },
{id: 'wand-seitheben', n: 'Seitheben gegen die Wand', parts: ['schulter.seit'], eq: ['body'], view: 'front', hl: ['delt'],
  props: pr.wall(164), dyn: [{k: 'press', at: k => addv(k.armR[1], [3, 0])}],
  f: [stF({hip: [124, 96], aR: [74, 84]}), stF({hip: [124, 96], aR: [70, 82]})], hold: true,
  reps: '3 × 20–30 s pro Seite', cues: ['Seitlich an die Wand, Arm leicht abgespreizt', 'Handrücken und Unterarm fest gegen die Wand drücken', 'Spannung halten, ruhig weiteratmen'], },

/* ===== Nacken & Hals ===== */
{id: 'shrugs', n: 'Shrugs', parts: ['nacken.trap'], eq: ['gym', 'home'], view: 'front', hl: ['trap'],
  dyn: [{k: 'db'}],
  f: [stF({aR: [86, 89]}), stF({aR: [86, 89], sy: 11})],
  reps: '3 × 12–15', cues: ['Hanteln seitlich, Arme gestreckt', 'Schultern gerade Richtung Ohren ziehen', 'Oben kurz halten, nicht kreisen'], },
{id: 'nacken-curl', n: 'Nacken-Curl mit Gewicht', parts: ['nacken.vorne'], eq: ['gym', 'home'], view: 'side', hl: ['neck'],
  props: pr.bench(74, 176, 128), dyn: [{k: 'plate', side: 1}],
  f: [{hip: [124, 119], t: 180, h: 150, lR: {to: [172, 165], b: -1}, aR: {rel: [160, -150]}}, {hip: [124, 119], t: 180, h: 218, lR: {to: [172, 165], b: -1}, aR: {rel: [160, -150]}}],
  reps: '2–3 × 15–20, leicht', cues: ['Rückenlage, Kopf über der Bankkante', 'Leichte Scheibe auf ein Handtuch auf der Stirn', 'Kinn langsam zur Brust, ohne Ruck'], tip: true},
{id: 'nacken-ext', n: 'Nackenstrecken mit Gewicht', parts: ['nacken.hinten'], eq: ['gym', 'home'], view: 'side', hl: ['neck', 'trap'],
  props: pr.bench(40, 176, 128), dyn: [{k: 'plate', side: -1}],
  f: [{hip: [120, 119], t: 0, h: 42, lR: [180, 180], fR: 90, aR: [96, 92]}, {hip: [120, 119], t: 0, h: -22, lR: [180, 180], fR: 90, aR: [96, 92]}],
  reps: '2–3 × 15–20, leicht', cues: ['Bauchlage, Kopf über der Bankkante', 'Leichte Scheibe am Hinterkopf festhalten', 'Kopf langsam heben bis zur Verlängerung des Rückens'], tip: true},
{id: 'nacken-seit', n: 'Seitliches Nackenbeugen mit der Hand', parts: ['nacken.seite'], eq: ['gym', 'home', 'body'], view: 'front', hl: ['neck'],
  f: [stF({h: -90, aR: {hd: [0, 11.5], b: 1}, aL: [96, 92]}), stF({h: -68, aR: {hd: [0, 11.5], b: 1}, aL: [96, 92]})],
  reps: '2–3 × 10–15 pro Seite', cues: ['Hand seitlich an den Kopf', 'Kopf gegen leichten Handdruck zur Schulter neigen', 'Langsam, ohne Ruck, dann Seite wechseln'], tip: true},
{id: 'kopfheben-rl', n: 'Kopfheben in Rückenlage', parts: ['nacken.vorne'], eq: ['body'], view: 'side', hl: ['neck'],
  props: pr.mat(36, 200),
  f: [supB(159, {hip: [128, 159], h: 182, lR: {to: [168, 165], b: -1}, lL: {to: [166, 165.5], b: -1}, aR: [4, 2]}), supB(159, {hip: [128, 159], h: 222, lR: {to: [168, 165], b: -1}, lL: {to: [166, 165.5], b: -1}, aR: [4, 2]})],
  reps: '2–3 × 15–20', cues: ['Rückenlage, Knie gebeugt', 'Kinn zur Brust und Kopf leicht anheben', '2 Sekunden halten, langsam ablegen'], tip: true},
{id: 'kopfheben-bl', n: 'Kopfheben in Bauchlage', parts: ['nacken.hinten'], eq: ['body'], view: 'side', hl: ['neck', 'trap'],
  props: pr.mat(28, 222),
  f: [{hip: [108, 158], t: 0, h: 14, aR: [176, 180], lR: [180, 180], fR: 90}, {hip: [108, 158], t: 0, h: -24, aR: [176, 180], lR: [180, 180], fR: 90}],
  reps: '2–3 × 15–20', cues: ['Bauchlage, Arme neben dem Körper', 'Kopf langsam anheben, Blick bleibt Richtung Boden', 'Kurz halten, langsam ablegen'], tip: true},
{id: 'handtuch-shrugs', n: 'Handtuch-Shrugs', parts: ['nacken.trap'], eq: ['body'], view: 'front', hl: ['trap'],
  dyn: [{k: 'towel', to: 'feet'}],
  f: [stF({aR: [84, 88]}), stF({aR: [84, 88], sy: 7})], hold: true,
  reps: '3 × 10 × 5 s', cues: ['Auf die Mitte eines Handtuchs stellen, Enden greifen', 'Schultern kräftig gegen das Handtuch hochziehen', '5 Sekunden halten, lösen, wiederholen'], },

/* ===== Core & Bauch ===== */
{id: 'kabel-crunch', n: 'Kabel-Crunch kniend', parts: ['core.oben'], eq: ['gym'], view: 'side', hl: ['abs'],
  props: pr.tower(214, 22) + pr.mat(40, 200), dyn: [{k: 'rope', from: [209, 22]}],
  f: [{hip: [98, 128], t: -74, h: -66, lR: [90, 180], fR: 90, aR: {hd: [-2, 9], b: 1}}, {hip: [98, 128], t: -12, h: 24, lR: [90, 180], fR: 90, aR: {hd: [-2, 9], b: 1}}],
  reps: '3 × 12–15', cues: ['Kniend, Seil neben dem Kopf', 'Oberkörper einrollen, Ellbogen Richtung Knie', 'Die Hüfte bleibt ruhig, nur der Bauch arbeitet'], },
{id: 'beinheben-haengend', n: 'Hängendes Beinheben', parts: ['core.unten'], eq: ['gym'], view: 'side', hl: ['abs'], nofloor: true,
  props: pr.pbar(60, 180, 6),
  f: [{hip: [118, 110], t: -90, h: -90, aR: {to: [118, 8], b: 1}, lR: [90, 90]}, {hip: [118, 110], t: -94, h: -90, aR: {to: [118, 8], b: 1}, lR: [-2, -2]}],
  reps: '3 × 8–12', cues: ['An der Stange hängen, Schultern aktiv', 'Beine ohne Schwung nach vorn heben', 'Einfacher: Knie zur Brust ziehen'], },
{id: 'holzhacker', n: 'Holzhacker am Kabel', parts: ['core.seite'], eq: ['gym'], view: 'front', hl: ['obl'],
  props: pr.tower(14, 22), dyn: [{k: 'cable', from: [19, 22], h: 'mid'}],
  f: [stF({hip: [126, 96], t: -98, lR: [74, 96], aR: {to: [86, 26], b: -1}, aL: {to: [82, 30], b: 1}}), stF({hip: [126, 96], t: -82, lR: [74, 96], aR: {to: [160, 120], b: 1}, aL: {to: [156, 124], b: -1}})],
  reps: '3 × 10–12 pro Seite', cues: ['Seitlich zum Kabel, Griff oben mit beiden Händen', 'Diagonal nach unten ziehen, Oberkörper dreht mit', 'Arme bleiben fast gestreckt, Bauch fest'], },
{id: 'ab-roller', n: 'Ab-Roller', parts: ['core.tief', 'core.oben'], eq: ['gym', 'home'], view: 'side', hl: ['abs'],
  props: pr.mat(30, 236), dyn: [{k: 'roller'}],
  f: [{hip: [96, 130], t: -28, h: 10, lR: {to: [64, 163], b: -1}, fR: 90, aR: {to: [148, 158], b: 1}}, {hip: [126, 142], t: -6, h: 2, lR: {to: [64, 163], b: -1}, fR: 90, aR: {to: [220, 158], b: 1}}],
  reps: '3 × 6–12', cues: ['Auf den Knien, Rolle unter den Schultern', 'Langsam nach vorn rollen, Rücken bleibt gerade', 'Nur so weit, wie du kein Hohlkreuz machst'], },
{id: 'crunch', n: 'Crunch', parts: ['core.oben'], eq: ['home', 'body'], view: 'side', hl: ['abs'],
  props: pr.mat(36, 200),
  f: [supB(159, {hip: [128, 159], h: 184, lR: {to: [168, 165], b: -1}, lL: {to: [166, 165.5], b: -1}, aR: {rel: [160, -150]}}), supB(159, {hip: [128, 159], t: 205, h: 222, lR: {to: [168, 165], b: -1}, lL: {to: [166, 165.5], b: -1}, aR: {rel: [160, -150]}})],
  reps: '3 × 15–20', cues: ['Rückenlage, Knie gebeugt, Arme vor der Brust', 'Schultern einrollen und anheben', 'Unterer Rücken bleibt am Boden. Zuhause mit Hantel auf der Brust'], },
{id: 'reverse-crunch', n: 'Reverse Crunch', parts: ['core.unten'], eq: ['home', 'body'], view: 'side', hl: ['abs'],
  props: pr.mat(36, 200),
  f: [{hip: [130, 159], t: 180, h: 182, aR: [2, 0], lR: [-80, 0], fR: -60}, {hip: [126, 150], t: 171, h: 180, aR: [4, 0], lR: [-128, -14], fR: -80}],
  reps: '3 × 12–15', cues: ['Rückenlage, Beine angewinkelt in der Luft', 'Becken einrollen, Knie Richtung Brust', 'Langsam zurück, ohne die Füße abzulegen'], },
{id: 'russian-twist', n: 'Russian Twist', parts: ['core.seite'], eq: ['home', 'body'], view: 'front', hl: ['obl'],
  props: pr.mat(40, 200), dyn: [{k: 'db1', h: 'R'}],
  f: [{hip: [120, 150], t: -100, tl: 0.85, lsc: [0.5, 0.72], lR: [-30, 150], aR: {to: [86, 120], b: 1}, aL: {to: [86, 124], b: 1}}, {hip: [120, 150], t: -80, tl: 0.85, lsc: [0.5, 0.72], lR: [-30, 150], aR: {to: [154, 120], b: -1}, aL: {to: [154, 124], b: -1}}],
  reps: '3 × 20 (je 10 pro Seite)', cues: ['Sitzen, Oberkörper leicht zurück, Füße heben', 'Hände von Seite zu Seite führen', 'Die Drehung kommt aus dem Oberkörper. Zuhause mit Hantel'], },
{id: 'seitstuetz', n: 'Seitstütz', parts: ['core.seite', 'core.tief'], eq: ['gym', 'home', 'body'], view: 'front', hl: ['obl'],
  props: pr.mat(30, 210),
  f: [{hip: [106, 154], t: angOf([106, 154], [160, 136]), h: angOf([106, 154], [160, 136]) - 8, lR: {to: [38, 162], b: 1}, lL: {to: [38, 157], b: -1}, aR: [92, 130, 1, 0.35], aL: [-78, -80]}, {hip: [108, 145], t: angOf([108, 145], [160, 134]), h: angOf([108, 145], [160, 134]) - 8, lR: {to: [38, 162], b: 1}, lL: {to: [38, 157], b: -1}, aR: [90, 130, 1, 0.35], aL: [-78, -80]}],
  reps: '3 × 20–45 s pro Seite', cues: ['Auf dem Unterarm, Ellbogen unter der Schulter', 'Hüfte hochdrücken, Körper bildet eine Linie', 'Halten oder langsam auf und ab bewegen'], },
{id: 'plank', n: 'Unterarmstütz (Plank)', parts: ['core.tief'], eq: ['gym', 'home', 'body'], view: 'side', hl: ['abs', 'low'],
  props: pr.mat(20, 200),
  f: [plankP([30, 164], -13.5, {h: -10, aR: [92, 2]}), plankP([30, 164], -12.6, {h: -9, aR: [92, 2]})], hold: true,
  reps: '3 × 30–60 s', cues: ['Ellbogen unter den Schultern', 'Körper bildet eine gerade Linie, Po nicht hoch', 'Bauch und Po anspannen, ruhig atmen'], },
{id: 'dead-bug', n: 'Dead Bug', parts: ['core.tief', 'core.unten'], eq: ['home', 'body'], view: 'side', hl: ['abs'],
  props: pr.mat(20, 210),
  f: [{hip: [130, 159], t: 180, h: 182, aR: [-90, -90], aL: [-88, -88], lR: [-88, 0], lL: [-86, 2], fR: -90},
      {hip: [130, 159], t: 180, h: 182, aR: [184, 184], aL: [-88, -88], lR: [-88, 0], lL: [4, 4], fR: -90},
      {hip: [130, 159], t: 180, h: 182, aR: [-90, -90], aL: [-88, -88], lR: [-88, 0], lL: [-86, 2], fR: -90},
      {hip: [130, 159], t: 180, h: 182, aR: [-90, -90], aL: [184, 184], lR: [4, 4], lL: [-86, 2], fR: -90}],
  reps: '3 × 8–10 pro Seite', cues: ['Rückenlage, Arme hoch, Knie im rechten Winkel', 'Gegenüberliegenden Arm und Bein langsam strecken', 'Unterer Rücken bleibt fest am Boden'], },
];
const GROUPS_T = [
  {id: 'ruecken', n: 'Rücken', parts: [['lat', 'Latissimus (Breite)'], ['ob', 'Oberer Rücken (Dicke)'], ['ur', 'Unterer Rücken']]},
  {id: 'brust', n: 'Brust', parts: [['oben', 'Obere Brust'], ['mitte', 'Mittlere Brust'], ['unten', 'Untere Brust']]},
  {id: 'bizeps', n: 'Bizeps', parts: [['lang', 'Langer Kopf (außen)'], ['kurz', 'Kurzer Kopf (innen)'], ['brach', 'Brachialis & Unterarm']]},
  {id: 'trizeps', n: 'Trizeps', parts: [['lang', 'Langer Kopf'], ['seit', 'Seitlicher Kopf'], ['med', 'Innerer Kopf']]},
  {id: 'schulter', n: 'Schulter', parts: [['vorne', 'Vordere Schulter'], ['seit', 'Seitliche Schulter'], ['hinten', 'Hintere Schulter']]},
  {id: 'nacken', n: 'Nacken & Hals', parts: [['vorne', 'Halsbeuger (vorne)'], ['hinten', 'Nackenstrecker (hinten)'], ['seite', 'Seitliche Halsmuskeln'], ['trap', 'Oberer Trapez']]},
  {id: 'core', n: 'Core & Bauch', parts: [['oben', 'Gerade Bauchmuskeln oben'], ['unten', 'Untere Bauchmuskeln'], ['seite', 'Seitliche Bauchmuskeln'], ['tief', 'Tiefe Rumpfmuskeln']]},
];
/* Abspielen: Frame-Zeit -> Haltung */
function poseAt(ex, ms) {
  const fr = ex.f, n = fr.length, seg = ex.hold ? 1400 : 1200, pause = 260;
  const cyc = n === 2 ? 2 * (seg + pause) : n * (seg + pause);
  let t = ms % cyc;
  const ease = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  if (n === 2) {
    if (t < pause) return fr[0];
    t -= pause; if (t < seg) return mixP(fr[0], fr[1], ease(t / seg));
    t -= seg; if (t < pause) return fr[1];
    t -= pause; return mixP(fr[1], fr[0], ease(t / (seg * 1.2 > seg ? seg : seg)));
  }
  const i = Math.floor(t / (seg + pause)), r = t - i * (seg + pause);
  const a = fr[i], b = fr[(i + 1) % n];
  return r < pause ? a : mixP(a, b, ease((r - pause) / seg));
}
function figFrame(ex, pose) {
  const inner = figSVG(solveFig(pose, ex.view), ex);
  return ex.z ? `<g transform="translate(120 ${FL}) scale(${ex.z}) translate(-120 -${FL})">${inner}</g>` : inner;
}

/* ---------- Zustand ---------- */
const st = {
  view: 'today', day: todayKey(), meal: mealByTime(), mealPicked: 0, web: false, weekOff: 0, foodTab: 'foods', foodQ: '',
  mode: 'loading', settings: null, sFresh: false, days: {}, dFresh: false, winFull: false, winOldest: '0000', fetched: {},
  foods: {}, recipes: {}, reviews: {}, pending: [], sample: null, limits: null, aiOff: false, aiReady: false, checked: false,
  profDrawn: null, restorePf: null, planDraft: null, slow: false, loadErr: false, revLive: null, leftAt: null, editId: null, tGroup: null,
};

/* ---------- Speicher (privat im Claude-Konto) ---------- */
let db = null, base = null;
const ref = {
  settings: () => db.doc(base + '/settings'),
  day: k => db.collection(base + '/lists/days').doc(k),
  food: id => db.collection(base + '/lists/foods').doc(id),
  recipe: id => db.collection(base + '/lists/recipes').doc(id),
  review: id => db.collection(base + '/lists/reviews').doc(id),
};
const wq = new Map();
function persist(kind, id, data) {
  if (!db) return;
  const r = ref[kind](id), k = r.path;
  let q = wq.get(k);
  if (!q) wq.set(k, q = {busy: false, has: false, data: null, r});
  q.has = true; q.data = data === null ? null : clone(data); q.r = r;
  if (!q.busy) flush(q);
}
async function flush(q) {
  q.busy = true;
  while (q.has) {
    const d = q.data; q.has = false;
    for (let i = 0; i < 2; i++) {
      try { if (d === null) await q.r.delete(); else await q.r.set(d); break; }
      catch (e) {
        if (e?.code === 'unavailable' && i === 0) { await sleep(600 + Math.random() * 900); continue; }
        saveFail(e); break;
      }
    }
  }
  q.busy = false;
}
const busyPath = p => { const q = wq.get(p); return !!q && (q.busy || q.has); };
function saveFail(e) {
  toast(e?.code === 'quota_exceeded' ? 'Speicher ist voll. Lösche alte Lebensmittel oder Rezepte.' : e?.code === 'invalid_argument' ? 'Speichern ist hier nicht erlaubt.' : 'Speichern hat nicht geklappt. Bitte Verbindung prüfen.');
}
function onColl(path, q, apply) {
  return q.onSnapshot(qs => {
    for (const ch of qs.docChanges()) {
      const id = ch.doc.id;
      if (busyPath(path + '/' + id)) continue;
      if (ch.type === 'removed') apply(id, null); else apply(id, clone(ch.doc.data()));
    }
    apply(null, null, qs);
    render();
  }, () => { apply(null, null, null, true); render(); });
}
async function initStore() {
  let user = null;
  try { [db, user] = await Promise.all([self.claude?.use?.('db'), self.claude?.use?.('user')]); } catch { db = null; }
  let id = null;
  try { id = user ? await user.id() : null; } catch { id = null; }
  if (!db || !id) { db = null; st.mode = 'memory'; st.sFresh = st.dFresh = true; render(); return; }
  base = 'data/users/' + id;
  st.mode = 'db';
  const tmr = setTimeout(() => { if (!st.sFresh || !st.dFresh) { st.slow = true; render(); } }, 10000);
  const ready = () => { if (st.sFresh && st.dFresh) { clearTimeout(tmr); st.slow = false; autoCheck(); } };
  const sp = ref.settings().path;
  ref.settings().onSnapshot(s => {
    if (!busyPath(sp)) {
      if (s.exists) st.settings = migrate(clone(s.data()));
      else if (!s.metadata.fromCache) st.settings = null;
    }
    if (!s.metadata.fromCache) st.sFresh = true;
    ready(); render();
  }, () => { st.sFresh = true; st.loadErr = true; ready(); render(); });
  const dp = base + '/lists/days';
  onColl(dp, db.collection(dp).orderBy('date', 'desc').limit(120), (id, data, qs, err) => {
    if (err) { st.dFresh = true; st.loadErr = true; ready(); return; }
    if (qs) {
      if (!qs.metadata.fromCache) st.dFresh = true;
      st.winFull = qs.size >= 120; st.winOldest = qs.size ? qs.docs[qs.docs.length - 1].id : '0000';
      ready(); return;
    }
    if (data) { if (!(id === saveK)) st.days[id] = data; }
    else if (id !== st.day) { delete st.days[id]; delete st.fetched[id]; }
  });
  const fp = base + '/lists/foods';
  onColl(fp, db.collection(fp).limit(1000), (id, data, qs) => { if (qs !== undefined && id === null) { buildIndex(); return; } if (data) st.foods[id] = data; else if (id) delete st.foods[id]; });
  const rp = base + '/lists/recipes';
  onColl(rp, db.collection(rp).limit(300), (id, data, qs) => { if (qs !== undefined && id === null) { buildIndex(); return; } if (data) st.recipes[id] = data; else if (id) delete st.recipes[id]; });
  const vp = base + '/lists/reviews';
  onColl(vp, db.collection(vp).orderBy('week', 'desc').limit(12), (id, data) => { if (!id) return; if (data) st.reviews[id] = data; else delete st.reviews[id]; });
}
async function ensureDay(k) {
  if (!db || st.days[k] || st.fetched[k]) return;
  if (!st.winFull || k >= st.winOldest) return;
  st.fetched[k] = 'loading'; render();
  try { const s = await ref.day(k).get(); if (s.exists && !st.days[k]) st.days[k] = clone(s.data()); st.fetched[k] = true; }
  catch { st.fetched[k] = false; }
  render();
}
function canEdit(k) {
  if (st.mode === 'memory') return true;
  if (st.mode !== 'db' || !st.dFresh) return false;
  if (st.days[k] || st.fetched[k] === true) return true;
  return !st.winFull || k >= st.winOldest;
}
function dayDoc(k) { const d = st.days[k] || (st.days[k] = {date: k, entries: [], sport: []}); d.entries ||= []; d.sport ||= []; return d; }
function saveDay(k) {
  if (saveK === k) { clearTimeout(saveT); saveK = null; }
  const d = dayDoc(k);
  d.date = k; d.upd = Date.now();
  const tg = targets(k);
  if (tg) d.target = {kcal: tg.kcal, p: tg.p, c: tg.c, f: tg.f, train: tg.train};
  persist('day', k, d);
}
let saveT = 0, saveK = null;
function saveSoon(k) { if (saveK && saveK !== k) flushSave(); saveK = k; clearTimeout(saveT); saveT = setTimeout(flushSave, 700); }
function flushSave() { clearTimeout(saveT); if (saveK) { const k = saveK; saveK = null; saveDay(k); } }
function setSettings(ns) { st.settings = ns; persist('settings', null, ns); render(); }

/* ---------- Ziele ---------- */
const emptyPlan = () => [[], [], [], [], [], [], []];
function defaults(phase = 'lean') {
  const P = PHASES[phase] || PHASES.lean;
  return {v: 2, sex: null, age: null, height: null, weight: null, neat: null, stepBase: 0, phase, pct: P.pct, pKg: P.p, fKg: P.f, plan: emptyPlan(), prefs: '', auto: true, adjust: 0, adjLog: [], adjAt: null, created: null};
}
function migrate(s) {
  const out = Object.assign(defaults(PHASES[s.phase] ? s.phase : 'lean'), s, {phase: PHASES[s.phase] ? s.phase : 'lean'});
  if (!Array.isArray(s.plan) || s.plan.length !== 7) {
    const a = {kraft: 'kraft-gk', hiit: 'hiit', lauf: 'lauf', rad: 'rad', kampf: 'kampf', team: 'ballsport', schwimm: 'schwimm'}[s.sessType] || 'kraft-gk';
    out.plan = [...Array(7)].map((_, i) => (s.trainDays || []).includes(i) ? [{a, min: +s.sessMin || 60, int: 1, ...(s.sessKcal > 0 ? {kcal: +s.sessKcal} : {})}] : []);
  }
  out.plan = out.plan.map(day => (Array.isArray(day) ? day : []).filter(p => p && SPORT[p.a]).map(p => ({a: p.a, min: +p.min || 60, int: [0, 1, 2].includes(p.int) ? p.int : 1, ...(p.kcal > 0 ? {kcal: +p.kcal} : {})})));
  return out;
}
const stepBase = s => s?.stepBase > 0 ? +s.stepBase : NEAT[s?.neat]?.st ?? 8000;
function weighIns(from, to) {
  const out = [];
  for (const [k, d] of Object.entries(st.days)) if (k >= from && k <= to && d?.weight > 0) out.push([k, +d.weight]);
  return out.sort((a, b) => a[0] < b[0] ? -1 : 1);
}
const avgW = a => a.length ? sum(a, x => x[1]) / a.length : null;
function curWeight(k = todayKey()) {
  const w7 = weighIns(addDays(k, -6), k);
  if (w7.length) return avgW(w7);
  const all = weighIns('0000-00-00', k);
  if (all.length) return all[all.length - 1][1];
  return +st.settings?.weight || 75;
}
function calc(s, w, burn) {
  const bmr = 10 * w + 6.25 * s.height - 5 * s.age + (s.sex === 'w' ? -161 : 5);
  const base = bmr * (NEAT[s.neat]?.f || 1.4);
  const floor = s.sex === 'w' ? 1200 : 1500;
  const raw = Math.round(((base + burn) * (1 + (+s.pct || 0) / 100) + (+s.adjust || 0)) / 10) * 10;
  const kcal = Math.max(floor, raw);
  const p = Math.round(w * s.pKg), f = Math.round(w * s.fKg);
  const c = Math.max(0, Math.round((kcal - p * 4 - f * 9) / 4));
  return {kcal, p, c, f, bmr: Math.round(bmr), base: Math.round(base), floored: raw < floor};
}
function planFor(k, s = st.settings) {
  const d = st.days[k] || {};
  let items = s?.plan?.[dow(k)] || [];
  if (!items.length && d.training === true) items = (s?.plan || []).find(x => x.length) || [];
  return items.map((p, i) => ({...p, i}));
}
function planState(k, s, w) {
  const d = st.days[k] || {}, plan = planFor(k, s), logged = (d.sport || []).map(spN);
  const skip = new Set(d.training === false ? plan.map(p => p.i) : (d.skip || []));
  const used = new Set();
  for (const x of logged) if (x.pi != null && plan[x.pi] && (!x.pa || x.pa === plan[x.pi].a)) used.add(x.pi);
  for (const x of logged) {
    if (x.pi != null && used.has(x.pi) && (!x.pa || x.pa === plan[x.pi]?.a)) continue;
    const key = coverKey(x.a), p = plan.find(p => !used.has(p.i) && !skip.has(p.i) && coverKey(p.a) === key);
    if (p) used.add(p.i);
  }
  const pk = p => p.kcal > 0 ? +p.kcal : actKcal(p.a, p.int ?? 1, p.min || 60, w);
  return {
    plan, logged,
    remaining: plan.filter(p => !used.has(p.i) && !skip.has(p.i)).map(p => ({...p, kcal: pk(p)})),
    skipped: plan.filter(p => skip.has(p.i) && !used.has(p.i)).map(p => ({...p, kcal: pk(p)})),
  };
}
function dayBurn(k, s, w) {
  const d = st.days[k] || {}, ps = planState(k, s, w);
  const lk = sum(ps.logged, 'kcal'), pk = sum(ps.remaining, 'kcal');
  const base = stepBase(s), steps = +d.steps || 0, sk = steps > base ? Math.round((steps - base) * STEP_K * w) : 0;
  return {total: lk + pk + sk, act: lk + pk, lk, pk, sk, steps, sbase: base, train: ps.logged.length + ps.remaining.length > 0, ps};
}
function targets(k) {
  const s = st.settings;
  if (!s || !s.height || !s.age) return null;
  const w = curWeight(k), b = dayBurn(k, s, w);
  return {...calc(s, w, b.total), ...b, w};
}
const eN = e => { const m = (+e.g || 0) / 100, n = e.n || {}; return {kcal: (+n.kcal || 0) * m, p: (+n.p || 0) * m, c: (+n.c || 0) * m, f: (+n.f || 0) * m}; };
function sumN(es) { const t = {kcal: 0, p: 0, c: 0, f: 0}; for (const e of es) { const v = eN(e); t.kcal += v.kcal; t.p += v.p; t.c += v.c; t.f += v.f; } return t; }
const totals = k => sumN(st.days[k]?.entries || []);
const bandTxt = b => `${sg2(b[0])} bis ${sg2(b[1])} %`;

/* ---------- Gewichts-Autopilot ---------- */
function nextCheck(s) {
  const t = todayKey(), c = s.created || t;
  const first = addDays(c, 14), a = s.adjAt ? addDays(s.adjAt, 7) : first;
  const n = a < first ? first : a;
  return n < t ? t : n;
}
function autoCheck() {
  const s = st.settings;
  if (!s || !s.auto || st.checked || !st.sFresh || !st.dFresh || !s.created) return;
  st.checked = true;
  const t = todayKey();
  if (daysBetween(s.created, t) < 14 || (s.adjAt && daysBetween(s.adjAt, t) < 7)) return;
  const a = weighIns(addDays(t, -6), t), b = weighIns(addDays(t, -13), addDays(t, -7));
  if (a.length < 2 || b.length < 2) return;
  const avgA = avgW(a), avgB = avgW(b), rate = (avgA - avgB) / avgB * 100;
  const P = PHASES[s.phase] || PHASES.lean, [lo, hi] = P.band;
  let delta = 0;
  if (rate < lo || rate > hi) {
    const kgWk = ((lo + hi) / 2 - rate) / 100 * avgA;
    delta = Math.round(Math.max(-250, Math.min(250, kgWk * 7700 / 7 * 0.5)) / 10) * 10;
    if (Math.abs(delta) < 30) delta = 0;
    const tot = (+s.adjust || 0) + delta;
    if (Math.abs(tot) > 1000) delta = Math.sign(tot) * 1000 - (+s.adjust || 0);
  }
  const ns = clone(s);
  ns.adjust = (+ns.adjust || 0) + delta; ns.adjAt = t;
  ns.adjLog = [{d: t, delta, rate: Math.round(rate * 100) / 100, phase: s.phase}, ...(ns.adjLog || [])].slice(0, 12);
  setSettings(ns);
}

/* ---------- Eingabe verstehen ---------- */
let IDX = new Map();
function buildIndex() {
  IDX = new Map();
  for (const f of Object.values(st.foods)) for (const a of [f.name, ...(f.aliases || [])]) { const n = norm(a); if (n) IDX.set(n, {t: 'f', id: f.id}); }
  for (const r of Object.values(st.recipes)) for (const a of [r.name, ...(r.aliases || [])]) { const n = norm(a); if (n) IDX.set(n, {t: 'r', id: r.id}); }
}
function lookup(n) {
  const tries = [n];
  if (n.length >= 6) tries.push(n.replace(/s$/, ''), n.replace(/n$/, ''), n.replace(/en$/, ''), n.replace(/e$/, ''));
  for (const v of tries) { const h = IDX.get(v); if (h) return h; }
  return null;
}
const splitParts = s => String(s).split(/\s*(?:;|\n|,(?!\d)|\s\+\s|\s+und\s+|\s+&\s+)\s*/i).map(x => x.trim()).filter(Boolean);
function toNum(x) {
  x = String(x).toLowerCase();
  if (x === '½') return .5;
  if (x in WORDNUM) return WORDNUM[x];
  if (x.includes('/')) { const [a, b] = x.split('/').map(Number); return b ? a / b : null; }
  return parseNum(x);
}
function stepsOf(part) {
  const m = String(part).trim().match(RE_STEPS);
  if (!m) return null;
  const s = (m[1] || m[2]).replace(/\s/g, '');
  const v = /k$/i.test(s) ? parseNum(s.slice(0, -1)) * 1000 : parseNum(s);
  return v > 0 && v < 200000 ? Math.round(v) : null;
}
function parseLocal(part) {
  const s = String(part || '').trim().replace(/\s+/g, ' ');
  let m = s.match(RE_A), qty = null, unit = null, raw = s;
  if (m && m[3]) { qty = toNum(m[1]); unit = m[2] || null; raw = m[3]; }
  else if ((m = s.match(RE_B))) { raw = m[1]; qty = toNum(m[2]); unit = m[3] || null; }
  unit = unit ? UNITS[unit.toLowerCase()] || null : null;
  if (unit === 'kg') { qty *= 1000; unit = 'g'; }
  if (unit === 'l') { qty *= 1000; unit = 'ml'; }
  if (!(qty > 0)) qty = null;
  return {qty, unit, name: norm(raw), raw: raw.trim()};
}
function mkEntry(o) {
  return {id: newId(), name: o.name, qty: o.qty ?? null, unit: o.unit || 'g', g: Math.round(o.g * 10) / 10, n: {kcal: +o.n.kcal || 0, p: +o.n.p || 0, c: +o.n.c || 0, f: +o.n.f || 0}, meal: o.meal || st.meal, note: o.note || '', src: o.src, food: o.food || null, recipe: o.recipe || null, txt: cleanStr(o.txt, 120), t: Date.now()};
}
function resolveLocal(part) {
  const p = parseLocal(part);
  if (!p.name) return null;
  const hit = lookup(p.name);
  if (!hit) return null;
  if (hit.t === 'r') {
    const r = st.recipes[hit.id];
    if (!r || !(r.g > 0)) return null;
    const pg = r.g / (r.portions || 1);
    if (p.unit === 'g' || p.unit === 'ml') return mkEntry({name: r.name, qty: p.qty, unit: p.unit, g: p.qty, n: r.n, src: 'recipe', recipe: r.id, txt: part});
    if (p.unit && p.unit !== 'portion' && p.unit !== 'stück') return null;
    const q = p.qty ?? 1;
    return mkEntry({name: r.name, qty: q, unit: 'portion', g: q * pg, n: r.n, src: 'recipe', recipe: r.id, txt: part});
  }
  const f = st.foods[hit.id];
  if (!f || !f.n) return null;
  let g, qty = p.qty, unit = p.unit, note = '';
  if (unit === 'g') g = qty;
  else if (unit === 'ml') g = qty * (f.units?.ml || 1);
  else if (qty == null && !unit) {
    if (!(f.lastG > 0)) return null;
    g = f.lastG; qty = f.lastQty ?? f.lastG; unit = f.lastUnit || 'g'; note = 'Menge wie zuletzt';
  } else {
    const u = unit || 'stück', w = f.units?.[u];
    if (!(w > 0)) return null;
    qty = qty ?? 1; g = qty * w; unit = u;
  }
  if (!(g > 0)) return null;
  return mkEntry({name: f.name, qty, unit, g, n: f.n, src: 'cache', food: f.id, note, txt: part});
}
function amountText(qty, unit, g) {
  if (!unit || unit === 'g') return `${f0(g ?? qty)} g`;
  if (unit === 'ml') return `${f0(qty)} ml`;
  const L = UL[unit] || [unit, unit];
  return `${f1(qty)} ${qty === 1 ? L[0] : L[1]} · ${f0(g)} g`;
}
function cleanN(o) {
  if (!o || typeof o !== 'object') return null;
  const p = num(o.p, 100), c = num(o.c, 100), f = num(o.f, 100);
  let kcal = num(o.kcal, 950);
  if (!(kcal > 0)) kcal = p * 4 + c * 4 + f * 9;
  if (!(kcal > 0) && String(o.kcal) !== '0') return null;
  return {kcal: Math.round(kcal), p: Math.round(p * 10) / 10, c: Math.round(c * 10) / 10, f: Math.round(f * 10) / 10};
}
function normFoods(res, web) {
  const out = [];
  for (const it of (Array.isArray(res?.foods) ? res.foods : []).slice(0, 40)) {
    const name = cleanStr(it?.name, 70);
    const n = cleanN(it?.per100);
    if (!name || !n) continue;
    let unit = String(it?.unit || '').toLowerCase();
    unit = UNIT_OK.has(unit) ? unit : null;
    let qty = it?.qty == null || it.qty === '' ? null : num(it.qty, 1e5);
    let g = num(it?.grams, 3e4);
    if ((unit === 'g' || unit === 'ml') && qty > 0 && !(g > 0)) g = qty;
    if (!(g > 0)) continue;
    if (!unit || !(qty > 0)) { unit = 'g'; qty = g; }
    if (unit === 'g') qty = g;
    const input = cleanStr(it?.input, 80);
    const src = String(it?.source || '');
    out.push({name: cap(name), n, qty, unit, g, note: cleanStr(it?.note, 90), input, alias: input ? parseLocal(input).name : '', source: web && /^https:\/\//i.test(src) ? src.slice(0, 300) : null});
  }
  return out;
}
function normSport(res, w) {
  return (Array.isArray(res?.sport) ? res.sport : []).slice(0, 10).map(x => {
    const a = SPORT[x?.type] ? x.type : 'sonst', int = [0, 1, 2].includes(+x?.int) ? +x.int : 1, min = Math.round(num(x?.minutes, 1440));
    const kcal = a === 'sonst' ? Math.round(num(x?.kcal, 4000) * w / 75) || actKcal(a, int, min || 30, w) : actKcal(a, int, min || 45, w);
    return {id: newId(), a, int, min: min || (a === 'sonst' ? 0 : 45), kcal, name: cap(cleanStr(x?.name, 50)) || actName(a)};
  }).filter(x => x.kcal > 0);
}
function findFoodId(name, aliases = []) {
  const sl = slug(name);
  if (sl && st.foods[sl]) return sl;
  for (const a of [name, ...aliases]) { const n = norm(a); if (!n) continue; const h = lookup(n); if (h?.t === 'f' && st.foods[h.id]) return h.id; }
  return null;
}
function upsertFood(d) {
  const id = findFoodId(d.name, d.aliases) || slug(d.name) || ('f-' + newId());
  const cur = st.foods[id];
  const food = cur ? clone(cur) : {id, name: d.name, n: d.n, units: {}, aliases: [], src: d.src || 'ki', note: d.note || '', used: 0, created: Date.now()};
  if (d.overwrite && cur) { food.n = d.n; food.src = d.src || food.src; if (d.rename) food.name = d.name; }
  const own = norm(food.name);
  food.aliases = [...new Set([...(food.aliases || []), ...(d.aliases || []).map(norm)])].filter(a => a && a !== own).slice(-24);
  if (d.unit && d.unit !== 'g' && d.qty > 0 && d.g > 0) food.units = {...(food.units || {}), [d.unit]: Math.round(d.g / d.qty * 100) / 100};
  if (d.source) food.source = d.source;
  if (d.touch !== false && d.g > 0) Object.assign(food, {used: (food.used || 0) + 1, last: Date.now(), lastG: d.g, lastQty: d.qty ?? d.g, lastUnit: d.qty == null ? 'g' : (d.unit || 'g')});
  st.foods[id] = food; buildIndex(); persist('food', id, food);
  return food;
}
function touchFood(id, e) {
  const f = st.foods[id]; if (!f) return;
  const nf = Object.assign(clone(f), {used: (f.used || 0) + 1, last: Date.now(), lastG: e.g, lastQty: e.qty ?? e.g, lastUnit: e.unit || 'g'});
  st.foods[id] = nf; persist('food', id, nf);
}
function touchRecipe(id) {
  const r = st.recipes[id]; if (!r) return;
  const nr = Object.assign(clone(r), {used: (r.used || 0) + 1, last: Date.now()});
  st.recipes[id] = nr; persist('recipe', id, nr);
}

/* ---------- Claude ---------- */
function aiErr(e) {
  switch (e?.code) {
    case 'not_granted': case 'sampling_disabled': case 'not_declared': case 'capability_disabled': case 'capability_removed':
      st.aiOff = true; render();
      return 'Automatisches Nachschlagen ist nicht freigegeben. Du kannst Werte manuell eintragen.';
    case 'rate_limited': return e.reason === 'usage_limit' ? 'Dein Claude-Kontingent ist gerade aufgebraucht. Später nochmal versuchen oder manuell eintragen.' : 'Gerade zu viele Anfragen. Kurz warten und nochmal tippen.';
    case 'session_expired': return 'Bitte bei Claude neu anmelden.';
    case 'image_rejected': return 'Das Foto ging nicht. Bitte ein anderes nehmen (JPG oder PNG).';
    case 'images_unavailable': return 'Fotos gehen in dieser Ansicht nicht.';
    case 'refused': return 'Claude konnte damit nichts anfangen. Anders formulieren?';
    case 'invalid_json': case 'empty_completion': return 'Die Antwort war unvollständig. Bitte nochmal versuchen.';
    case 'cancelled': return '';
    default: return 'Das hat nicht geklappt. Bitte nochmal versuchen.';
  }
}
function foodPrompt(text, web, k) {
  const tg = k ? targets(k) : null;
  const plan = tg ? tg.ps.remaining.map(p => `${actName(p.a)} (${f0(p.min)} min)`).join(', ') : '';
  return `Du bist die Nährwert-Datenbank eines Fitness-Trackers in Deutschland. Zerlege die Eingabe in Lebensmittel, Sport und Schritte. Antworte nur mit JSON.

Eingabe: «${text}»

Lebensmittel:
- name: kurzer, üblicher deutscher Name im Singular, Marke nur wenn genannt (z. B. "Mozzarella", "Ei", "Toastbrot"). Zubereitete Varianten mit Zustand im Namen, z. B. "Reis, gekocht".
- input: der Teil der Eingabe, der dieses Lebensmittel meint.
- qty und unit wie eingegeben. unit ist eines von: g, ml, stück, scheibe, el, tl, portion, becher, glas, tasse, packung, dose, handvoll, riegel, messlöffel, kugel. Nur eine Zahl ohne Einheit: "stück". Keine Menge: übliche Portion mit qty 1 und unit "portion".
- grams: Gesamtgewicht in Gramm (bei ml das Gewicht der Flüssigkeit).
- per100: kcal, p (Eiweiß), c (Kohlenhydrate), f (Fett) je 100 g, realistische Werte wie im Bundeslebensmittelschlüssel oder auf deutschen Verpackungen. Reis, Nudeln, Haferflocken, Linsen usw. ohne Angabe: Trockengewicht (roh).
- note: kurze Annahme, wenn du schätzen musstest (z. B. "1 Ei Gr. M ≈ 60 g", "roh gewogen"), sonst "".${web ? `
- Ist ein Markenprodukt genannt, suche im Web nach den Herstellerangaben und nutze diese Werte. source: https-Link zur Quelle, sonst "".` : ''}

Sport (jede Einheit einzeln, auch mehrere am selben Tag):
- type: eines von ${Object.keys(SPORT).join(', ')}. kraft-gk = Krafttraining Ganzkörper, kraft-ok = Oberkörper, kraft-arme = Arme und Schultern, cross = Crosstrainer, ballsport = Basketball, Handball, Volleyball; sonst = alles andere.
- name: kurzer deutscher Name, z. B. "Krafttraining Beine" oder "Laufen".
- minutes: Dauer in Minuten; fehlt sie, übliche Dauer schätzen.
- int: 0 = locker, 1 = normal, 2 = hart (Laufen ca. 8 / 10 / 12 km/h; Kraft: Technik / normales Training / schwere Sätze mit kurzen Pausen).
- kcal: nur bei type "sonst" der zusätzliche Verbrauch über dem Ruheumsatz für 75 kg, sonst 0.
${plan ? `Für heute geplant: ${plan}. Ein allgemeines "Gym", "Training" oder "Pumpen" meint das geplante Krafttraining, also denselben type.` : 'Für heute ist kein Training geplant.'}

Schritte: steps als Zahl, wenn Schritte genannt sind (z. B. "9k Schritte" = 9000), sonst null. Spaziergänge mit Schrittzahl zählen nur als Schritte.

Was du nicht zuordnen kannst, kommt in unclear.

Beispiel:
{"foods":[{"input":"2 Eier","name":"Ei","qty":2,"unit":"stück","grams":120,"per100":{"kcal":143,"p":12.6,"c":0.7,"f":9.5},"note":"1 Ei Gr. M ≈ 60 g"${web ? ',"source":""' : ''}}],"sport":[{"input":"45 min Joggen","name":"Laufen","type":"lauf","minutes":45,"int":1,"kcal":0}],"steps":null,"unclear":[]}`;
}
function labelPrompt(hint) {
  return `Das Bild zeigt eine Lebensmittel-Verpackung oder ihre Nährwerttabelle. Lies die Nährwerte je 100 g (bzw. 100 ml) ab. Antworte nur mit JSON:
{"ok":true,"name":"Produktname mit Marke, falls lesbar","per100":{"kcal":0,"p":0,"c":0,"f":0},"portion":null,"note":""}
- kcal: Brennwert in kcal. Steht nur kJ da, rechne kJ / 4,184.
- p = Eiweiß, c = Kohlenhydrate gesamt (nicht "davon Zucker"), f = Fett gesamt.
- portion: Portionsgröße in g laut Packung, sonst null.
- Gibt es nur Werte pro Portion, rechne auf 100 g um und nenne das in note.
- Ist keine Nährwerttabelle lesbar: {"ok":false,"note":"kurzer Grund"}.${hint ? `
Der Nutzer nennt das Produkt so: «${hint}».` : ''}`;
}
async function initAI() {
  try { st.sample = (await self.claude?.use?.('sample')) || null; } catch { st.sample = null; }
  if (st.sample) { try { st.limits = await st.sample.limits(); } catch { st.limits = null; } }
  st.aiReady = true; render();
}
const aiOn = () => !!st.sample && !st.aiOff;

/* ---------- Eintragen ---------- */
function addText(text) {
  text = String(text || '').trim();
  if (!text) return false;
  const k = st.day;
  if (!canEdit(k)) { toast('Einen Moment, deine Daten laden noch …'); return false; }
  const parts = splitParts(text);
  let steps = null;
  const rest = parts.filter(p => { const v = stepsOf(p); if (v) { steps = v; return false; } return true; });
  if (!rest.length) { commit(k, [], [], [], steps); return true; }
  const local = rest.map(resolveLocal);
  if (local.every(Boolean)) {
    for (const e of local) { e.meal = st.meal; if (e.food) touchFood(e.food, e); if (e.recipe) touchRecipe(e.recipe); }
    commit(k, local, [], [], steps);
    return true;
  }
  if (!aiOn()) {
    if (!st.aiReady) { toast('Einen Moment, Claude wird noch verbunden …'); return false; }
    if (steps) commit(k, [], [], [], steps);
    openManual(rest.join(', ')); return true;
  }
  if (steps) { const d = dayDoc(k); d.steps = steps; saveDay(k); }
  const job = {id: newId(), day: k, meal: st.meal, text: steps ? rest.join(', ') : text, web: st.web && !!st.limits?.webSearch, status: 'run'};
  st.pending.push(job);
  runJob(job);
  return true;
}
async function runJob(job) {
  job.status = 'run'; job.msg = ''; job.ctl = new AbortController(); render();
  try {
    const opts = {signal: job.ctl.signal};
    if (job.web) opts.webSearch = true;
    const res = await st.sample.json(foodPrompt(job.text, job.web, job.day), opts);
    const items = normFoods(res, job.web), sport = normSport(res, curWeight(job.day));
    const steps = Math.round(num(res?.steps, 200000)) || null;
    const unclear = (Array.isArray(res?.unclear) ? res.unclear : []).map(x => cleanStr(x, 40)).filter(Boolean).slice(0, 4);
    if (!items.length && !sport.length && !steps) {
      job.status = 'err';
      job.msg = unclear.length ? 'Nicht erkannt: ' + unclear.join(', ') : 'Nichts erkannt. Anders formulieren oder manuell eintragen.';
      render(); return;
    }
    st.pending = st.pending.filter(j => j !== job);
    const src = job.web ? 'web' : 'ki';
    const entries = items.map(it => {
      const fd = upsertFood({name: it.name, n: it.n, aliases: [it.alias], src, note: it.note, source: it.source, qty: it.qty, unit: it.unit, g: it.g});
      return mkEntry({name: fd.name, qty: it.qty, unit: it.unit, g: it.g, n: fd.n, src, food: fd.id, note: it.note, meal: job.meal, txt: it.input || job.text});
    });
    commit(job.day, entries, sport, unclear, steps);
  } catch (e) {
    if (e?.code === 'cancelled') { st.pending = st.pending.filter(j => j !== job); render(); return; }
    job.status = 'err'; job.msg = aiErr(e); render();
  }
}
function commit(k, entries, sport = [], unclear = [], steps = null) {
  const d = dayDoc(k), oldSteps = d.steps;
  d.entries = [...d.entries, ...entries];
  if (sport.length) d.sport = [...d.sport, ...sport];
  if (steps) d.steps = steps;
  saveDay(k); render();
  const kc = sum(entries, e => eN(e).kcal), bits = [];
  if (entries.length === 1) bits.push(`${entries[0].name} · ${f0(kc)} kcal eingetragen`);
  else if (entries.length) bits.push(`${entries.length} Einträge · ${f0(kc)} kcal`);
  if (sport.length) bits.push(sport.map(s => `${s.name} +${f0(s.kcal)} kcal`).join(', '));
  if (steps) bits.push(`${f0(steps)} Schritte`);
  if (unclear.length) bits.push(`nicht erkannt: ${unclear.join(', ')}`);
  const ids = new Set([...entries, ...sport].map(x => x.id));
  const undo = () => {
    const dd = dayDoc(k);
    dd.entries = dd.entries.filter(e => !ids.has(e.id));
    dd.sport = dd.sport.filter(s => !ids.has(s.id));
    if (steps) dd.steps = oldSteps ?? null;
    if (st.editId && ids.has(st.editId)) st.editId = null;
    saveDay(k); render();
  };
  const edit = entries.length === 1 && !sport.length ? () => openInline(k, entries[0].id) : null;
  toast(bits.join(' · '), undo, edit);
}
function quickAdd(t, id) {
  const k = st.day;
  if (!canEdit(k)) { toast('Einen Moment, deine Daten laden noch …'); return; }
  let e = null;
  if (t === 'r') { const r = st.recipes[id]; if (!r) return; e = mkEntry({name: r.name, qty: 1, unit: 'portion', g: r.g / (r.portions || 1), n: r.n, src: 'recipe', recipe: r.id, txt: r.name}); touchRecipe(id); }
  else { const f = st.foods[id]; if (!f) return; e = mkEntry({name: f.name, qty: f.lastQty ?? f.lastG, unit: f.lastUnit || 'g', g: f.lastG, n: f.n, src: 'cache', food: f.id, txt: `${amountText(f.lastQty ?? f.lastG, f.lastUnit || 'g', f.lastG).split(' · ')[0]} ${f.name}`}); touchFood(id, e); }
  commit(k, [e]);
}
function saveWeight() {
  const k = st.day;
  if (!canEdit(k)) { toast('Einen Moment, deine Daten laden noch …'); return; }
  const inp = $('wIn'), raw = inp.value.trim(), d = dayDoc(k);
  if (!raw) { if (d.weight) { d.weight = null; saveDay(k); toast('Gewicht entfernt'); inp.blur(); render(); } return; }
  const w = num(raw, 400);
  if (!(w >= 30 && w <= 350)) { toast('Bitte ein Gewicht zwischen 30 und 350 kg eingeben.'); return; }
  d.weight = Math.round(w * 10) / 10;
  saveDay(k); inp.blur(); render();
  toast(`${f1(d.weight)} kg gespeichert`);
}
function saveSteps() {
  const k = st.day;
  if (!canEdit(k)) { toast('Einen Moment, deine Daten laden noch …'); return; }
  const inp = $('stIn'), raw = inp.value.trim(), d = dayDoc(k);
  if (!raw) { if (d.steps) { d.steps = null; saveDay(k); toast('Schritte entfernt'); inp.blur(); render(); } return; }
  const v = Math.round(num(raw, 200000));
  if (!(v > 0)) { toast('Bitte eine Schrittzahl eingeben.'); return; }
  d.steps = v; saveDay(k); inp.blur(); render();
  toast(`${f0(v)} Schritte gespeichert`);
}

/* ---------- Einträge direkt bearbeiten ---------- */
const curEntry = () => st.days[st.day]?.entries?.find(e => e.id === st.editId) || null;
function setQty(e, q) {
  if (!(q > 0)) return false;
  if (e.unit === 'g') { e.qty = Math.round(q * 10) / 10; e.g = e.qty; }
  else { const per = e.qty > 0 ? e.g / e.qty : (e.unit === 'ml' ? 1 : e.g); e.qty = Math.round(q * 100) / 100; e.g = Math.round(e.qty * per * 10) / 10; }
  return true;
}
const qtyVal = e => e.unit === 'g' ? e.g : (e.qty ?? 1);
const unitTxt = e => e.unit === 'g' ? 'g' : e.unit === 'ml' ? `ml · ${f0(e.g)} g` : `${(UL[e.unit] || [e.unit, e.unit])[e.qty === 1 ? 0 : 1]} · ${f0(e.g)} g`;
function entryInner(e) {
  const v = eN(e);
  return `<span class="nm">${esc(e.name)}<small>${esc(amountText(e.qty, e.unit, e.g))}${e.note ? ' · ' + esc(e.note) : ''}</small></span><span class="kv"><b class="n">${f0(v.kcal)}<span> kcal</span></b><small>P ${f0(v.p)} · KH ${f0(v.c)} · F ${f0(v.f)}</small></span>`;
}
function entryRow(e) {
  const open = st.editId === e.id;
  const head = `<button class="er" data-act="entry" data-id="${esc(e.id)}" aria-expanded="${open}">${entryInner(e)}</button>`;
  if (!open) return head;
  return `<div class="edw">${head}<div class="ed">
    <div class="qty"><button class="ib" data-act="qtyStep" data-v="-1" aria-label="Weniger">${I.minus}</button><label class="sr" for="edQty">Menge</label><input id="edQty" class="inp" inputmode="decimal" enterkeyhint="done" value="${esc(fi(qtyVal(e)))}"><button class="ib" data-act="qtyStep" data-v="1" aria-label="Mehr">${I.plus}</button><span class="u" id="edUnit">${esc(unitTxt(e))}</span></div>
    <div class="seg" role="group" aria-label="Mahlzeit">${MEALS.map(([id, l]) => `<button type="button" data-act="moveTo" data-v="${id}" aria-pressed="${e.meal === id}">${l}</button>`).join('')}</div>
    <div class="edb"><button class="chip" data-act="entryDel">Löschen</button><button class="chip" data-act="entryMore">Name, Werte, neu nachschlagen</button><button class="chip dark" data-act="entryDone">Fertig</button></div>
  </div></div>`;
}
function patchEntry(e) {
  const row = document.querySelector(`.er[data-act="entry"][data-id="${cssq(e.id)}"]`);
  if (row) row.innerHTML = entryInner(e);
  if ($('edUnit')) $('edUnit').textContent = unitTxt(e);
  const sec = document.querySelector(`.meal[data-meal="${e.meal}"] .mh .n`);
  if (sec) { const t = sumN((st.days[st.day]?.entries || []).filter(x => x.meal === e.meal)); sec.textContent = `${f0(t.kcal)} kcal · ${f0(t.p)} g P`; }
  drawHero(st.day);
}
function openInline(k, id) {
  flushSave();
  st.day = k; st.editId = id;
  if (st.view !== 'today') go('today'); else render();
  requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector(`.er[data-id="${cssq(id)}"]`)?.scrollIntoView({block: 'center', behavior: 'smooth'})));
}

/* ---------- Ziehen und Ablegen ---------- */
const drag = {row: null, active: false, timer: 0, sx: 0, sy: 0, x: 0, y: 0, dx: 0, dy: 0, ghost: null, over: null, from: null, id: null, iv: 0, eat: false, touchAt: 0, mouse: false};
function dragCancelPending() { clearTimeout(drag.timer); drag.timer = 0; if (!drag.active) drag.row = null; }
function dragBegin(row, x, y) {
  drag.timer = 0;
  if (!row.isConnected || st.editId === row.dataset.id) { drag.row = null; return; }
  flushSave();
  drag.active = true; drag.id = row.dataset.id; drag.from = row.closest('.meal')?.dataset.meal;
  const r = row.getBoundingClientRect();
  drag.dx = x - r.left; drag.dy = y - r.top;
  const g = row.cloneNode(true);
  g.classList.add('ghost'); g.removeAttribute('data-act'); g.setAttribute('aria-hidden', 'true');
  g.style.width = r.width + 'px'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px';
  document.body.appendChild(g); drag.ghost = g;
  row.classList.add('lifted'); document.body.classList.add('dragging');
  try { navigator.vibrate?.(12); } catch {}
  drag.iv = setInterval(dragAutoScroll, 16);
  dragMove(x, y);
}
function dragMove(x, y) {
  drag.x = x; drag.y = y;
  if (drag.ghost) { drag.ghost.style.left = (x - drag.dx) + 'px'; drag.ghost.style.top = (y - drag.dy) + 'px'; }
  const m = document.elementFromPoint(x, y)?.closest('.meal[data-meal]') || null;
  if (m !== drag.over) { drag.over?.classList.remove('drop'); drag.over = m; m?.classList.add('drop'); }
}
function dragAutoScroll() {
  const H = innerHeight, bottom = H - (matchMedia('(max-width: 899px)').matches ? 100 : 30);
  const v = drag.y < 90 ? -Math.ceil((90 - drag.y) / 6) : drag.y > bottom ? Math.ceil((drag.y - bottom) / 6) : 0;
  if (v) { scrollBy(0, Math.max(-18, Math.min(18, v))); dragMove(drag.x, drag.y); }
}
function dragEnd(drop) {
  clearInterval(drag.iv);
  const to = drop ? drag.over?.dataset.meal : null, id = drag.id, from = drag.from;
  drag.ghost?.remove(); drag.over?.classList.remove('drop');
  document.querySelector('.er.lifted')?.classList.remove('lifted');
  document.body.classList.remove('dragging');
  Object.assign(drag, {row: null, active: false, ghost: null, over: null, id: null, from: null, eat: true});
  setTimeout(() => { drag.eat = false; }, 80);
  if (to && from && to !== from) moveEntry(id, to); else render();
}
function moveEntry(id, to) {
  const k = st.day, e = st.days[k]?.entries?.find(x => x.id === id);
  if (!e || e.meal === to || !canEdit(k)) { render(); return; }
  const from = e.meal;
  e.meal = to; saveDay(k); render();
  toast(`${e.name} → ${MEAL[to]}`, () => { const x = st.days[k]?.entries?.find(y => y.id === id); if (x) { x.meal = from; saveDay(k); render(); } });
}
function dragRowAt(target) {
  const row = target.closest?.('#meals .er[data-act="entry"]');
  return row && !row.closest('.edw') ? row : null;
}
$('meals').addEventListener('touchstart', ev => {
  drag.touchAt = Date.now();
  if (ev.touches.length !== 1 || drag.active) return;
  const row = dragRowAt(ev.target);
  if (!row) return;
  const t = ev.touches[0];
  drag.row = row; drag.sx = t.clientX; drag.sy = t.clientY;
  clearTimeout(drag.timer);
  drag.timer = setTimeout(() => drag.row && dragBegin(drag.row, drag.sx, drag.sy), 380);
}, {passive: true});
document.addEventListener('touchmove', ev => {
  const t = ev.touches[0];
  if (drag.active) { ev.preventDefault(); if (t) dragMove(t.clientX, t.clientY); return; }
  if (drag.timer && t && Math.hypot(t.clientX - drag.sx, t.clientY - drag.sy) > 10) dragCancelPending();
}, {passive: false});
document.addEventListener('touchend', ev => { if (drag.active) { ev.preventDefault(); dragEnd(true); } else dragCancelPending(); }, {passive: false});
document.addEventListener('touchcancel', () => { if (drag.active) dragEnd(false); else dragCancelPending(); });
$('meals').addEventListener('mousedown', ev => {
  if (ev.button !== 0 || Date.now() - drag.touchAt < 800) return;
  const row = dragRowAt(ev.target);
  if (!row) return;
  drag.row = row; drag.sx = ev.clientX; drag.sy = ev.clientY; drag.mouse = true;
});
document.addEventListener('mousemove', ev => {
  if (!drag.mouse) return;
  if (!drag.active && drag.row && Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy) > 6) { ev.preventDefault(); dragBegin(drag.row, ev.clientX, ev.clientY); }
  if (drag.active) { ev.preventDefault(); dragMove(ev.clientX, ev.clientY); }
});
document.addEventListener('mouseup', () => { if (drag.mouse && drag.active) dragEnd(true); drag.mouse = false; drag.row = null; });
document.addEventListener('click', ev => { if (drag.eat) { drag.eat = false; ev.stopPropagation(); ev.preventDefault(); } }, true);
document.addEventListener('contextmenu', ev => { if (drag.active || drag.timer) ev.preventDefault(); });

/* ---------- Anzeige ---------- */
let rq = 0;
function render() { if (!rq) rq = requestAnimationFrame(() => { rq = 0; draw(); }); }
function draw() {
  const setup = st.sFresh && st.mode !== 'loading' && !st.settings;
  const show = st.mode === 'loading' || !st.sFresh ? 'loading' : setup ? 'profile' : st.view;
  for (const v of ['loading', 'today', 'week', 'train', 'foods', 'profile']) $('v-' + v).hidden = v !== show;
  $('tabs').hidden = show === 'loading' || setup;
  for (const b of $('tabs').querySelectorAll('button')) b.setAttribute('aria-current', b.dataset.v === show ? 'page' : 'false');
  drawBanners();
  if (show === 'profile') { const mode = setup ? 'setup' : 'profile'; if (st.profDrawn !== mode) renderProfile(setup); }
  else st.profDrawn = null;
  if (show === 'today') drawToday();
  if (show === 'week') drawWeek();
  if (show === 'foods') drawFoods();
  if (show === 'train') drawTrain();
}
function drawBanners() {
  const out = [];
  if (st.mode === 'memory') out.push('<b>Speichern geht hier nicht.</b> Öffne den Tracker in der Claude-App oder melde dich bei Claude an. Sonst sind deine Einträge nach dem Neuladen weg.');
  if (st.slow) out.push('Deine Daten laden noch. Wenn das so bleibt, prüf bitte deine Verbindung.');
  if (st.loadErr) out.push('Ein Teil deiner Daten konnte nicht geladen werden. Lade die Seite später neu.');
  const html = out.map(t => `<div class="note">${t}</div>`).join('');
  if ($('banners').innerHTML !== html) $('banners').innerHTML = html;
}
function drawToday() {
  const k = st.day, t = todayKey();
  $('dTitle').textContent = k === t ? 'Heute' : k === addDays(t, -1) ? 'Gestern' : k === addDays(t, 1) ? 'Morgen' : fmtDay(k);
  $('dSub').textContent = dfLong.format(parseKey(k));
  $('toToday').hidden = k === t;
  const tg = targets(k);
  if (!tg) return;
  drawHero(k, tg);
  for (const b of $('mealSeg').children) b.setAttribute('aria-checked', b.dataset.v === st.meal ? 'true' : 'false');
  $('labelBtn').hidden = !(aiOn() && st.limits?.images);
  const wb = $('webBtn');
  wb.hidden = !(aiOn() && st.limits?.webSearch);
  wb.setAttribute('aria-pressed', st.web ? 'true' : 'false');
  $('aiHint').textContent = st.aiReady && !st.sample ? 'Automatisches Nachschlagen ist in dieser Ansicht nicht verfügbar. Gemerkte Lebensmittel und manuelle Einträge gehen trotzdem.' : st.aiOff ? 'Automatisches Nachschlagen ist nicht freigegeben. Gemerkte Lebensmittel und manuelle Einträge gehen trotzdem.' : st.web ? 'Websuche ist an: genauer für Markenprodukte, dauert aber länger.' : '';
  drawQuick();
  drawMeals(k);
  drawSport(k, tg);
  drawSteps(k, tg);
  drawWeight(k);
  drawAdj();
}
function drawHero(k, tg = targets(k)) {
  if (!tg) return;
  const s = st.settings, P = PHASES[s.phase] || PHASES.lean, tot = totals(k);
  const left = tg.kcal - tot.kcal, C = 2 * Math.PI * 52, pa = Math.min(1, tot.kcal / tg.kcal), pb = Math.min(1, Math.max(0, -left) / tg.kcal);
  $('ringA').setAttribute('stroke-dasharray', `${(pa * C).toFixed(1)} ${C.toFixed(1)}`);
  $('ringB').setAttribute('stroke-dasharray', `${(pb * C).toFixed(1)} ${C.toFixed(1)}`);
  $('ringA').style.opacity = pa > 0.004 ? 1 : 0;
  $('ringB').style.opacity = pb > 0.004 ? 1 : 0;
  $('kLeft').textContent = f0(Math.abs(left));
  $('kLbl').textContent = left >= 0 ? 'kcal übrig' : 'kcal drüber';
  const mac = [['p', 'Protein', 'var(--pro)'], ['c', 'Kohlenhydrate', 'var(--carb)'], ['f', 'Fett', 'var(--fat)']];
  $('macros').innerHTML = mac.map(([key, label, col]) => {
    const have = tot[key], goal = tg[key], rest = goal - have;
    return `<div class="mrow"><div class="h"><span>${label}</span><span class="n">${f0(have)}<small> / ${f0(goal)} g</small></span></div><div class="bar"><i style="width:${goal ? Math.min(100, have / goal * 100).toFixed(1) : 0}%;background:${col}"></i></div><div class="s mute">${rest > 0.5 ? `noch ${f0(rest)} g` : rest < -2 ? `${f0(-rest)} g drüber` : 'Ziel erreicht'}</div></div>`;
  }).join('');
  const act = tg.act ? `<span>${tg.lk ? 'Training &amp; Sport' : 'Training geplant'} <b class="n">+${f0(tg.act)}</b></span>` : '<span>Ruhetag</span>';
  $('kStats').innerHTML = `<span><b class="n">${f0(tot.kcal)}</b>gegessen</span><span><b class="n">${f0(tg.kcal)}</b>Ziel</span>${act}${tg.sk ? `<span>Schritte <b class="n">+${f0(tg.sk)}</b></span>` : ''}${s.adjust ? `<span>Autopilot <b class="n">${sg(s.adjust)}</b></span>` : ''}`;
  const n = tg.ps.logged.length + tg.ps.remaining.length;
  $('trainChip').innerHTML = (tg.train ? I.dumb + (n > 1 ? `Trainingstag · ${n} Einheiten` : 'Trainingstag') : I.moon + 'Ruhetag');
  $('trainChip').setAttribute('aria-pressed', tg.train ? 'true' : 'false');
  $('phaseChip').textContent = `${P.name} · ${s.pct > 0 ? '+' : s.pct < 0 ? '−' : '±'}${f1(Math.abs(s.pct))} %`;
}
function drawQuick() {
  const rs = Object.values(st.recipes).sort((a, b) => (b.last || 0) - (a.last || 0)).slice(0, 5);
  const fs = Object.values(st.foods).filter(f => f.lastG > 0).sort((a, b) => (b.last || 0) - (a.last || 0)).slice(0, 10);
  const html = rs.map(r => `<button type="button" class="chip r" data-act="quick" data-t="r" data-id="${esc(r.id)}">${I.plus}${esc(r.name)}</button>`).join('')
    + fs.map(f => `<button type="button" class="chip" data-act="quick" data-t="f" data-id="${esc(f.id)}">${I.plus}${esc(f.name)} · ${esc(amountText(f.lastQty ?? f.lastG, f.lastUnit || 'g', f.lastG))}</button>`).join('');
  const q = $('quick');
  if (q.innerHTML !== html) q.innerHTML = html;
  q.hidden = !html;
}
function jobRow(j) {
  if (j.status === 'err') return `<div class="job err"><span class="t">${esc(j.text)}<small>${esc(j.msg)}</small></span><button class="chip" data-act="jobRetry" data-id="${j.id}">Nochmal</button><button class="chip" data-act="jobManual" data-id="${j.id}">Manuell</button><button class="chip" data-act="jobDrop" data-id="${j.id}" aria-label="Verwerfen">${I.x}</button></div>`;
  return `<div class="job"><span class="spin"></span><span class="t">${esc(j.text)}<small>${j.web ? 'Claude sucht im Web nach den Herstellerwerten …' : 'Claude schlägt die Nährwerte nach …'}</small></span><button class="chip" data-act="jobCancel" data-id="${j.id}">Abbrechen</button></div>`;
}
function drawMeals(k) {
  const box = $('meals');
  if (drag.active || box.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
  const d = st.days[k], es = d?.entries || [], jobs = st.pending.filter(j => j.day === k);
  if (st.editId && !es.some(e => e.id === st.editId)) st.editId = null;
  if (st.fetched[k] === 'loading') { box.innerHTML = '<div class="meal"><p class="empty"><span class="spin"></span> Tag wird geladen …</p></div>'; return; }
  box.innerHTML = MEALS.map(([id, label]) => {
    const list = es.filter(e => e.meal === id), js = jobs.filter(j => j.meal === id), t = sumN(list);
    return `<div class="meal" data-meal="${id}"><div class="mh"><h2>${label}</h2><span class="n">${list.length ? `${f0(t.kcal)} kcal · ${f0(t.p)} g P` : ''}</span><button class="ib" data-act="mealAdd" data-v="${id}" aria-label="Zu ${label} hinzufügen">${I.plus}</button></div>${list.map(entryRow).join('')}${js.map(jobRow).join('')}${!list.length && !js.length ? '<p class="empty">Noch nichts eingetragen</p>' : ''}</div>`;
  }).join('') + (es.length ? '<p class="tip">Tippen zum Ändern · gedrückt halten und auf eine andere Mahlzeit ziehen zum Verschieben</p>' : '');
}
function drawSport(k, tg) {
  const ps = tg.ps;
  const planned = ps.remaining.map(p => `<div class="act plan"><span class="nm">${esc(actName(p.a))}<small>Geplant · ${f0(p.min)} min · ${INT[p.int ?? 1]}</small></span><span class="k n">+${f0(p.kcal)}</span><span class="bt"><button class="chip" data-act="planDone" data-i="${p.i}">${I.check}Erledigt</button><button class="chip" data-act="planSkip" data-i="${p.i}">Fällt aus</button></span></div>`).join('');
  const logged = ps.logged.map(x => `<button class="er" data-act="actEdit" data-id="${esc(x.id)}"><span class="nm">${esc(x.name || actName(x.a))}<small>${x.min ? f0(x.min) + ' min · ' : ''}${INT[x.int]}${x.own ? ' · kcal laut Uhr' : ''}</small></span><span class="kv"><b class="n">+${f0(x.kcal)}<span> kcal</span></b></span></button>`).join('');
  const skipped = ps.skipped.map(p => `<div class="act skip"><span class="nm">${esc(actName(p.a))}<small>Fällt heute aus</small></span><button class="chip" data-act="planUnskip" data-i="${p.i}">Doch machen</button></div>`).join('');
  const tip = planned ? '<p class="tip">Trägst du ein Training ein, ersetzt es das geplante. Extra-Sport kommt dazu.</p>' : '';
  const xs = exOf(st.days[k]);
  const xl = xs.length ? `<p class="tip">Übungen: ${xs.map(id => esc(EXI[id].n)).join(', ')} · <button type="button" class="lnk" data-act="go" data-v="train">Abdeckung ansehen</button></p>` : '';
  $('sportBox').innerHTML = `<div class="meal"><div class="mh"><h2>Training &amp; Sport</h2><span class="n">${tg.act ? '+' + f0(tg.act) + ' kcal' : ''}</span><button class="ib" data-act="actAdd" aria-label="Training oder Sport hinzufügen">${I.plus}</button></div>${planned}${logged}${skipped}${!planned && !logged && !skipped ? '<p class="empty">Ruhetag. Tippe auf +, um Training oder Sport einzutragen, oder schreib es oben ins Feld, z. B. „60 min Beine und 30 min Laufen“.</p>' : ''}${tip}${xl}</div>`;
}
function drawSteps(k, tg) {
  const box = $('stepCard');
  if (box.contains(document.activeElement)) return;
  const d = st.days[k] || {}, base = tg.sbase;
  const info = d.steps > base ? `${f0(d.steps - base)} Schritte über deiner Alltags-Basis von ${f0(base)}: <b>+${f0(tg.sk)} kcal</b>.` : `Deine Alltags-Basis von ${f0(base)} Schritten ist schon eingerechnet. Jeder Schritt darüber gibt Extra-Kalorien.`;
  box.innerHTML = `<div class="wh"><h2>Schritte</h2>${d.steps ? `<span class="s">${f0(d.steps)} eingetragen</span>` : ''}</div>
    <div class="wrow"><label class="sr" for="stIn">Schritte</label><input id="stIn" class="inp" inputmode="numeric" enterkeyhint="done" placeholder="z. B. 9.500" value="${d.steps ? esc(String(d.steps)) : ''}"><span class="u">Schritte</span><button class="btn" data-act="stSave">Speichern</button></div>
    <p class="s">${info}</p><p class="s">Spaziergänge nicht zusätzlich als Sport eintragen. Tipp: „9500 Schritte“ geht auch oben ins Eingabefeld.</p>`;
}
function drawWeight(k) {
  const box = $('wCard');
  if (box.contains(document.activeElement)) return;
  const s = st.settings, d = st.days[k], P = PHASES[s.phase] || PHASES.lean;
  const a = weighIns(addDays(k, -6), k), b = weighIns(addDays(k, -13), addDays(k, -7));
  const A = avgW(a), B = avgW(b), rate = A && B ? (A - B) / B * 100 : null;
  let info = A ? `Ø 7 Tage: <b>${f1(A)} kg</b>` : 'Noch keine Wiegung in den letzten 7 Tagen.';
  if (rate != null) info += ` · Tempo <b>${sg2(rate)} %</b> pro Woche, Ziel für ${P.name}: ${bandTxt(P.band)}`;
  let auto = '';
  if (s.auto) auto = a.length < 2 ? 'Autopilot: wieg dich 2–3× pro Woche, am besten morgens nach dem Aufstehen.' : `Autopilot: nächster Check ${nextCheck(s) === todayKey() ? 'heute' : 'am ' + fmtDay(nextCheck(s))}`;
  box.innerHTML = `<div class="wh"><h2>Gewicht</h2>${d?.weight ? `<span class="s">für ${k === todayKey() ? 'heute' : fmtDay(k)} eingetragen</span>` : ''}</div>
    <div class="wrow"><label class="sr" for="wIn">Gewicht in kg</label><input id="wIn" class="inp" inputmode="decimal" enterkeyhint="done" placeholder="${A ? fi(A) : 'z. B. 80,4'}" value="${d?.weight ? fi(d.weight) : ''}"><span class="u">kg</span><button class="btn" data-act="wSave">Speichern</button></div>
    <p class="s">${info}</p>${auto ? `<p class="s">${auto}</p>` : ''}`;
}
function drawAdj() {
  const s = st.settings, L = s.adjLog?.[0], box = $('adjBanner');
  if (!s.auto || !L || L.seen || L.reset || daysBetween(L.d, todayKey()) > 6) { box.innerHTML = ''; return; }
  const P = PHASES[L.phase] || PHASES[s.phase] || PHASES.lean;
  const txt = L.delta ? `<span><b>Autopilot: ${sg(L.delta)} kcal pro Tag.</b> Dein Gewicht ändert sich gerade um ${sg2(L.rate)} % pro Woche, Ziel für ${P.name}: ${bandTxt(P.band)}.</span>` : `<span><b>Wochen-Check: Tempo passt.</b> ${sg2(L.rate)} % pro Woche liegt im Ziel für ${P.name}.</span>`;
  box.innerHTML = `<div class="note">${txt}<span class="sp">${L.delta ? '<button class="chip" data-act="adjUndo">Rückgängig</button>' : ''}<button class="chip" data-act="adjOk">OK</button></span></div>`;
}

/* ---------- Woche ---------- */
const ro = new ResizeObserver(() => drawWChart());
function weekRange(off) { const t = todayKey(), start = addDays(addDays(t, -dow(t)), off * 7); return [start, addDays(start, 6)]; }
function weekRows(off) {
  const t = todayKey(), [start] = weekRange(off);
  return [...Array(7)].map((_, i) => {
    const k = addDays(start, i), d = st.days[k], has = (d?.entries?.length || 0) > 0;
    const tg = k > t ? null : (k < t && d?.target ? d.target : targets(k));
    return {k, d, has, tot: totals(k), tg, train: tg?.train ?? planFor(k).length > 0, future: k > t};
  });
}
const isHit = r => r.has && r.tg && Math.abs(r.tot.kcal - r.tg.kcal) <= r.tg.kcal * 0.1 && r.tot.p >= r.tg.p * 0.9;
function drawWeek() {
  const s = st.settings, P = PHASES[s.phase] || PHASES.lean, [start, end] = weekRange(st.weekOff);
  const rows = weekRows(st.weekOff), logged = rows.filter(r => r.has && r.tg), hits = logged.filter(isHit).length;
  const av = f => logged.length ? sum(logged, f) / logged.length : 0;
  const A = avgW(weighIns(start, end)), B = avgW(weighIns(addDays(start, -7), addDays(start, -1)));
  const title = logged.length ? `${hits} von ${logged.length} ${logged.length === 1 ? 'Tag' : 'Tagen'} im Ziel` : 'Noch keine Einträge in dieser Woche';
  const kAvg = av(r => r.tot.kcal), kGoal = av(r => r.tg.kcal), pAvg = av(r => r.tot.p), pGoal = av(r => r.tg.p);
  const wk = start, rev = st.revLive?.wk === wk ? st.revLive.text : st.reviews[wk]?.text || '';
  const drow = r => {
    const lbl = `<span class="dl">${DOW[dow(r.k)]}<small>${fmtShort(r.k)}</small>${r.train ? '<small class="tr">Training</small>' : ''}</span>`;
    if (!r.has || !r.tg) return `<button class="drow" data-act="openDay" data-v="${r.k}">${lbl}<span class="s">${r.future ? '' : 'nichts eingetragen'}</span><span></span></button>`;
    const pk = Math.min(r.tot.kcal / r.tg.kcal, 1.3) / 1.3 * 100, pp = Math.min(r.tot.p / r.tg.p, 1.3) / 1.3 * 100;
    return `<button class="drow" data-act="openDay" data-v="${r.k}">${lbl}<span><span class="track"><i style="width:${pk.toFixed(1)}%;background:var(--acc)"></i><u></u></span><span class="track thin"><i style="width:${pp.toFixed(1)}%;background:var(--pro)"></i><u></u></span></span><span class="v"><b class="n">${f0(r.tot.kcal)}</b> / ${f0(r.tg.kcal)} kcal${isHit(r) ? ' <span class="hit">✓</span>' : ''}<br>${f0(r.tot.p)} / ${f0(r.tg.p)} g Protein</span></button>`;
  };
  $('weekBox').innerHTML = `
    <div class="whead"><button class="ib" data-act="wk" data-v="-1" aria-label="Vorherige Woche">${I.left}</button><div class="t"><h1>${esc(title)}</h1><div class="d">${st.weekOff === 0 ? 'Diese Woche' : st.weekOff === -1 ? 'Letzte Woche' : 'Woche'} · ${fmtShort(start)} bis ${fmtShort(end)}</div></div><button class="ib" data-act="wk" data-v="1" aria-label="Nächste Woche" ${st.weekOff >= 0 ? 'disabled' : ''}>${I.right}</button></div>
    <div class="kpis">
      <div class="kpi a"><span>Ø Kalorien</span><b class="n">${logged.length ? f0(kAvg) : '–'}</b><small>${logged.length ? `Ziel Ø ${f0(kGoal)} · ${sg(Math.round((kAvg - kGoal) / kGoal * 100))} %` : 'noch keine Daten'}</small></div>
      <div class="kpi"><span>Ø Protein</span><b class="n">${logged.length ? f0(pAvg) + ' g' : '–'}</b><small>${logged.length ? `Ziel Ø ${f0(pGoal)} g` : 'noch keine Daten'}</small></div>
      <div class="kpi"><span>Ø KH / Fett</span><b class="n">${logged.length ? `${f0(av(r => r.tot.c))} / ${f0(av(r => r.tot.f))}` : '–'}</b><small>${logged.length ? `Ziel ${f0(av(r => r.tg.c))} / ${f0(av(r => r.tg.f))} g` : 'noch keine Daten'}</small></div>
      <div class="kpi"><span>Gewicht Ø</span><b class="n">${A ? f1(A) + ' kg' : '–'}</b><small>${A && B ? `${sg2((A - B) / B * 100)} % zur Vorwoche · Ziel ${bandTxt(P.band)}` : 'zu wenige Wiegungen'}</small></div>
    </div>
    <div class="wgrid">
      <div class="card"><h2>Tag für Tag</h2>${rows.map(drow).join('')}<div class="legend"><span><i style="background:var(--acc)"></i>Kalorien</span><span><i style="background:var(--pro)"></i>Protein</span><span>Strich = Ziel · ✓ = Kalorien ±10 % und mind. 90 % Protein</span></div></div>
      <div style="display:grid;gap:14px">
        <div class="card"><h2>Gewichtsverlauf</h2><p class="s">Punkte = Wiegungen, Linie = 7-Tage-Schnitt, bis zu 6 Wochen</p><svg id="wSvg" height="170" role="img" aria-label="Gewichtsverlauf"></svg><p class="s" id="wEmpty" hidden>Noch zu wenige Wiegungen. Trag dein Gewicht auf der Heute-Seite ein.</p></div>
        <div class="card"><h2>Coach-Feedback</h2><p class="rev" id="revTxt">${rev ? esc(rev) : logged.length ? 'Hol dir eine kurze Einordnung deiner Woche mit zwei konkreten Tipps.' : 'Sobald du Einträge hast, kann der Coach deine Woche auswerten.'}</p><button class="btn line" data-act="review" ${!logged.length || st.revLive || !aiOn() ? 'disabled' : ''}>${st.revLive ? '<span class="spin"></span> Coach schreibt …' : rev ? 'Neu erstellen' : 'Feedback holen'}</button></div>
      </div>
    </div>`;
  ro.disconnect();
  ro.observe($('wSvg'));
}
function drawWChart() {
  const svg = $('wSvg');
  if (!svg || $('v-week').hidden) return;
  const W = Math.max(260, svg.clientWidth || 320), H = 170, L = 40, R = 10, T = 12, Bm = 24;
  const [, end] = weekRange(st.weekOff), pts = weighIns(addDays(end, -41), end), start = pts[0]?.[0] || end, span = Math.max(7, daysBetween(start, end));
  $('wEmpty').hidden = pts.length >= 2;
  if (pts.length < 2) { svg.innerHTML = ''; return; }
  const vals = pts.map(p => p[1]);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (hi - lo < 1) { const m = (hi + lo) / 2; lo = m - 0.5; hi = m + 0.5; }
  const x = k => L + daysBetween(start, k) / span * (W - L - R), y = v => T + (hi - v) / (hi - lo) * (H - T - Bm);
  const avg = pts.map(([k]) => [k, avgW(pts.filter(([k2]) => k2 <= k && k2 >= addDays(k, -6)))]);
  const path = avg.map(([k, v], i) => `${i ? 'L' : 'M'}${x(k).toFixed(1)},${y(v).toFixed(1)}`).join('');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<g style="fill:var(--mute)" font-size="12" font-family="Barlow, sans-serif">
    <line x1="${L}" x2="${W - R}" y1="${y(hi)}" y2="${y(hi)}" style="stroke:var(--line)"/><line x1="${L}" x2="${W - R}" y1="${y(lo)}" y2="${y(lo)}" style="stroke:var(--line)"/>
    <text x="${L - 6}" y="${y(hi) + 4}" text-anchor="end">${f1(hi)}</text><text x="${L - 6}" y="${y(lo) + 4}" text-anchor="end">${f1(lo)}</text>
    <text x="${L}" y="${H - 6}">${fmtShort(start)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${fmtShort(end)}</text></g>
    ${pts.map(([k, v]) => `<circle cx="${x(k).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3.5" style="fill:var(--s1);stroke:var(--mute)" stroke-width="1.5"/>`).join('')}
    <path d="${path}" fill="none" style="stroke:var(--acc)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function reviewPrompt(off) {
  const s = st.settings, P = PHASES[s.phase] || PHASES.lean, [start, end] = weekRange(off), rows = weekRows(off).filter(r => r.has && r.tg);
  const A = avgW(weighIns(start, end)), B = avgW(weighIns(addDays(start, -7), addDays(start, -1)));
  const acts = r => { const ps = planState(r.k, s, curWeight(r.k)); const names = [...ps.logged.map(x => x.name || actName(x.a)), ...ps.remaining.map(p => actName(p.a) + ' (geplant)')]; return names.length ? ', Training: ' + names.join(' + ') : ''; };
  return `Du bist ein ehrlicher, motivierender Ernährungscoach in einem Fitness-Tracker. Schreib eine kurze Wochenauswertung auf Deutsch in Du-Form: 3 bis 4 Sätze Einordnung, danach genau 2 konkrete Tipps für nächste Woche, jeder in einer eigenen Zeile, die mit "– " beginnt. Kein Markdown, keine Überschriften, keine erfundenen Zahlen.

Phase: ${P.name} (Ziel-Tempo ${bandTxt(P.band)} Körpergewicht pro Woche)
Tage (gegessen / Ziel):
${rows.map(r => `${DOW[dow(r.k)]} ${fmtShort(r.k)}: ${f0(r.tot.kcal)} / ${f0(r.tg.kcal)} kcal, Protein ${f0(r.tot.p)} / ${f0(r.tg.p)} g, KH ${f0(r.tot.c)} / ${f0(r.tg.c)} g, Fett ${f0(r.tot.f)} / ${f0(r.tg.f)} g${r.d?.steps ? `, ${f0(r.d.steps)} Schritte` : ''}${acts(r)}`).join('\n')}
Gewicht: ${A ? `Ø diese Woche ${f1(A)} kg` : 'keine Wiegung diese Woche'}${B ? `, Ø Vorwoche ${f1(B)} kg` : ''}
Autopilot-Anpassung bisher: ${sg(+s.adjust || 0)} kcal pro Tag`;
}
async function runReview() {
  if (!aiOn() || st.revLive) return;
  const off = st.weekOff, [wk] = weekRange(off);
  st.revLive = {wk, text: 'Coach denkt nach …'}; render();
  try {
    const {text} = await st.sample(reviewPrompt(off), {cache: false, onText: ({text}) => { st.revLive.text = text; const el = $('revTxt'); if (el) el.textContent = text; }});
    st.reviews[wk] = {week: wk, text: text.slice(0, 3000), at: Date.now()};
    persist('review', wk, st.reviews[wk]);
  } catch (e) { const m = aiErr(e); if (m) toast(m); }
  st.revLive = null; render();
}

/* ---------- Lebensmittel & Rezepte ---------- */
function drawFoods() {
  $('tabF').setAttribute('aria-selected', st.foodTab === 'foods' ? 'true' : 'false');
  $('tabR').setAttribute('aria-selected', st.foodTab === 'recipes' ? 'true' : 'false');
  const nf = Object.keys(st.foods).length, nr = Object.keys(st.recipes).length;
  $('tabF').textContent = `Lebensmittel${nf ? ' · ' + nf : ''}`;
  $('tabR').textContent = `Rezepte${nr ? ' · ' + nr : ''}`;
  $('fNew').textContent = st.foodTab === 'foods' ? '+ Lebensmittel' : '+ Rezept';
  const q = norm(st.foodQ), match = o => !q || norm(o.name).includes(q) || (o.aliases || []).some(a => a.includes(q));
  let html;
  if (st.foodTab === 'foods') {
    const arr = Object.values(st.foods).filter(match).sort((a, b) => (b.used || 0) - (a.used || 0) || a.name.localeCompare(b.name, 'de'));
    html = arr.map(f => `<button class="er" data-act="food" data-id="${esc(f.id)}"><span class="nm">${esc(f.name)}<span class="tag">${esc(SRC[f.src] || 'Claude')}</span><small>je 100 g${Object.entries(f.units || {}).filter(([u]) => u !== 'ml').slice(0, 2).map(([u, w]) => ` · 1 ${esc(UL[u]?.[0] || u)} = ${f0(w)} g`).join('')}${f.used ? ` · ${f0(f.used)}× gegessen` : ''}</small></span><span class="kv"><b class="n">${f0(f.n?.kcal)}<span> kcal</span></b><small>P ${f1(f.n?.p)} · KH ${f1(f.n?.c)} · F ${f1(f.n?.f)}</small></span></button>`).join('')
      || `<p class="s">${q ? 'Nichts gefunden.' : 'Noch leer. Sobald du auf der Heute-Seite etwas einträgst, taucht es hier auf.'}</p>`;
  } else {
    const arr = Object.values(st.recipes).filter(match).sort((a, b) => (b.last || 0) - (a.last || 0) || a.name.localeCompare(b.name, 'de'));
    html = arr.map(r => { const pg = r.g / (r.portions || 1), v = eN({g: pg, n: r.n}); return `<button class="er" data-act="recipe" data-id="${esc(r.id)}"><span class="nm">${esc(r.name)}<small>${f0(r.portions || 1)} ${(r.portions || 1) === 1 ? 'Portion' : 'Portionen'} · ${f0(pg)} g je Portion · ${(r.items || []).length} Zutaten</small></span><span class="kv"><b class="n">${f0(v.kcal)}<span> kcal</span></b><small>je Portion · P ${f0(v.p)} g</small></span></button>`; }).join('')
      || `<p class="s">${q ? 'Nichts gefunden.' : 'Noch keine Rezepte. Leg z. B. deinen Proteinshake an und trag ihn danach mit einem Tipp ein.'}</p>`;
  }
  if ($('flist').innerHTML !== html) $('flist').innerHTML = html;
}

/* ---------- Profil & Einrichtung ---------- */
function adjInfo(s) {
  const log = (s.adjLog || []).filter(l => l.delta || l.reset || l.undone).slice(0, 4);
  return `<div class="adjlog"><span><b>Aktuelle Anpassung: ${sg(+s.adjust || 0)} kcal pro Tag</b></span>${log.map(l => `<span>${fmtDay(l.d)}: ${l.reset ? 'zurückgesetzt' : l.undone ? `${sg(l.undone)} kcal, rückgängig gemacht` : `${sg(l.delta)} kcal (Tempo ${sg2(l.rate)} %/Woche)`}</span>`).join('')}${s.adjust ? '<button type="button" class="chip" data-act="adjReset" style="justify-self:start">Anpassung zurücksetzen</button>' : ''}</div>`;
}
function planEdHTML() {
  return DOW.map((n, i) => {
    const items = st.planDraft?.[i] || [];
    return `<div class="prow"><b>${n}</b><span class="pitems">${items.length ? items.map((p, j) => `<span class="pchip">${esc(actLabel(p))}<button type="button" data-act="planDel" data-d="${i}" data-j="${j}" aria-label="${esc(actName(p.a))} am ${DOWL[i]} entfernen">${I.x}</button></span>`).join('') : '<span class="s">Ruhetag</span>'}</span><button type="button" class="ib" data-act="planAdd" data-d="${i}" aria-label="Training am ${DOWL[i]} hinzufügen">${I.plus}</button></div>`;
  }).join('');
}
function formHTML(s, setup) {
  const v = x => x == null || x === '' || x === 0 ? '' : esc(fi(x));
  return `${setup
    ? '<div class="intro"><h1>Lass uns deine Ziele berechnen</h1><p>Ein paar Angaben, dann rechnet der Tracker Kalorien, Protein, Kohlenhydrate und Fett für jeden Wochentag aus. Alles lässt sich später im Profil ändern.</p></div>'
    : '<div class="intro"><h1>Profil &amp; Ziele</h1><p>Änderungen gelten ab sofort. Vergangene Tage behalten ihre damaligen Ziele.</p></div>'}
  <div class="pgrid">
    <div class="card" role="group" aria-labelledby="hBody"><h2 id="hBody">Körper</h2>
      <div class="seg" role="radiogroup" aria-label="Geschlecht"><label><input type="radio" name="sex" value="m" ${s.sex === 'm' ? 'checked' : ''}>Mann</label><label><input type="radio" name="sex" value="w" ${s.sex === 'w' ? 'checked' : ''}>Frau</label></div>
      <div class="g3">
        <label class="fld">Alter<input class="inp" id="pAge" name="age" inputmode="numeric" placeholder="z. B. 28" value="${v(s.age)}"></label>
        <label class="fld">Größe (cm)<input class="inp" id="pHeight" name="height" inputmode="numeric" placeholder="z. B. 180" value="${v(s.height)}"></label>
        <label class="fld">Gewicht (kg)<input class="inp" id="pWeight" name="weight" inputmode="decimal" placeholder="z. B. 78,5" value="${v(s.weight)}"></label>
      </div>
      <p class="s">${setup ? 'Startgewicht. Sobald du dich auf der Heute-Seite wiegst, rechnet der Tracker mit deinem 7-Tage-Schnitt.' : 'Startgewicht. Gibt es Wiegungen, zählt dein 7-Tage-Schnitt.'}</p>
    </div>
    <div class="card" role="group" aria-labelledby="hNeat"><h2 id="hNeat">Alltag ohne Sport</h2><div class="opts">${NEAT.map((o, i) => `<label class="opt"><input type="radio" name="neat" value="${i}" ${s.neat === i ? 'checked' : ''}><b>${o.t}</b><span>${o.s}</span></label>`).join('')}</div>
      <label class="fld">Typische Schritte pro Tag<input class="inp" id="pSteps" name="stepBase" inputmode="numeric" placeholder="${f0(stepBase(s))}" value="${s.stepBase > 0 ? esc(String(s.stepBase)) : ''}"></label>
      <p class="s">Diese Schritte stecken schon im Alltag. Trägst du an einem Tag mehr ein, gibt es dafür Extra-Kalorien.</p>
    </div>
    <div class="card" role="group" aria-labelledby="hPhase"><h2 id="hPhase">Phase</h2><div class="opts">${Object.entries(PHASES).map(([id, p]) => `<label class="opt"><input type="radio" name="phase" value="${id}" ${s.phase === id && !setup ? 'checked' : ''}><b>${p.name}</b><span>${p.sub} · ${p.pct > 0 ? '+' : p.pct < 0 ? '−' : '±'}${Math.abs(p.pct)} % kcal · Protein ${f1(p.p)} g/kg</span></label>`).join('')}</div>
      <details class="fine"><summary>Feinjustierung</summary>
        <div class="g3">
          <label class="fld">Kalorien ± %<input class="inp" id="pPct" name="pct" inputmode="text" value="${esc(fi(s.pct))}"></label>
          <label class="fld">Protein g/kg<input class="inp" id="pPkg" name="pKg" inputmode="decimal" value="${esc(fi(s.pKg))}"></label>
          <label class="fld">Fett g/kg<input class="inp" id="pFkg" name="fKg" inputmode="decimal" value="${esc(fi(s.fKg))}"></label>
        </div>
        <p class="s">Kohlenhydrate füllen den Rest auf. Wechselst du die Phase, springen diese Werte auf die Standardwerte der Phase.</p>
      </details>
    </div>
    <div class="card" role="group" aria-labelledby="hTrain"><h2 id="hTrain">Trainingsplan</h2>
      <p class="s">Was trainierst du an welchem Tag? Mehrere Einheiten pro Tag gehen auch, z. B. Beine und danach Laufen. Auf der Heute-Seite hakst du sie ab oder lässt sie ausfallen.</p>
      <div class="pled" id="planEd">${planEdHTML()}</div>
    </div>
    <div class="card" role="group" aria-labelledby="hCoach"><h2 id="hCoach">Coach</h2>
      <label class="fld">Vorlieben und No-Gos für Vorschläge<textarea class="inp" id="pPrefs" name="prefs" placeholder="z. B. vegetarisch, keine Pilze, laktosefrei">${esc(s.prefs || '')}</textarea></label>
      <label class="tog"><input type="checkbox" id="pAuto" name="auto" ${s.auto !== false ? 'checked' : ''}><span><b>Gewichts-Autopilot</b>Passt die Kalorien einmal pro Woche an dein Gewichtstempo an. Dafür 2–3× pro Woche wiegen.</span></label>
      ${setup ? '' : adjInfo(s)}
    </div>
  </div>
  <div class="card prev" id="pPrev" aria-live="polite"></div>
  <p class="perr" id="pErr" role="alert"></p>
  <button class="btn acc big wide" type="submit">${setup ? 'Ziele berechnen und loslegen' : 'Speichern'}</button>`;
}
function renderProfile(setup) {
  const f = $('pf');
  const s = setup ? {...defaults('lean'), phase: null} : st.settings;
  const draft = st.restorePf?.__plan;
  st.planDraft = Array.isArray(draft) && draft.length === 7 ? draft : clone(s.plan || emptyPlan());
  f.innerHTML = formHTML(s, setup);
  st.profDrawn = setup ? 'setup' : 'profile';
  if (st.restorePf) { formFill(f, st.restorePf); st.restorePf = null; }
  updatePreview();
}
function readForm(f) {
  const val = n => f.elements[n]?.value ?? '';
  const radio = n => f.querySelector(`input[name="${n}"]:checked`)?.value ?? null;
  const ph = radio('phase'), P = PHASES[ph] || PHASES.lean, nt = radio('neat');
  return {
    sex: radio('sex'), age: Math.round(num(val('age'), 120)) || null, height: Math.round(num(val('height'), 260)) || null, weight: Math.round(num(val('weight'), 400) * 10) / 10 || null,
    neat: nt == null ? null : +nt, stepBase: Math.round(num(val('stepBase'), 50000)) || 0, phase: ph,
    pct: snum(val('pct'), -40, 40) ?? P.pct, pKg: snum(val('pKg'), 0.8, 4) ?? P.p, fKg: snum(val('fKg'), 0.4, 2.5) ?? P.f,
    prefs: cleanStr(val('prefs'), 300), auto: !!f.elements.auto?.checked,
  };
}
function formRaw(f) {
  const o = {};
  for (const el of f.elements) {
    if (!el.name) continue;
    if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; }
    else if (el.type === 'checkbox') { (o[el.name] ||= []); if (el.checked) o[el.name].push(el.value); }
    else o[el.name] = el.value;
  }
  if (st.planDraft) o.__plan = clone(st.planDraft);
  return o;
}
function formFill(f, o) {
  for (const el of f.elements) {
    if (!el.name || !(el.name in o)) continue;
    const v = o[el.name];
    if (el.type === 'radio') el.checked = el.value === v;
    else if (el.type === 'checkbox') el.checked = Array.isArray(v) && v.includes(el.value);
    else el.value = v;
  }
}
function formWeight() {
  const setup = st.profDrawn === 'setup';
  if (!setup && weighIns(addDays(todayKey(), -6), todayKey()).length) return curWeight();
  return num($('pWeight')?.value, 400) || +st.settings?.weight || 75;
}
function updatePreview() {
  const f = $('pf'), box = $('pPrev');
  if (!f || !box) return;
  const r = readForm(f), setup = st.profDrawn === 'setup';
  const hasW = !setup && weighIns(addDays(todayKey(), -6), todayKey()).length > 0;
  const w = hasW ? curWeight() : r.weight;
  if ($('pSteps')) $('pSteps').placeholder = f0(r.neat != null ? NEAT[r.neat].st : 8000);
  if (!r.sex || !r.age || !r.height || !w || r.neat == null || !r.phase) { box.innerHTML = '<h2>Deine Ziele</h2><p class="s">Füll Körper, Alltag und Phase aus, dann erscheinen hier deine Ziele für jeden Wochentag.</p>'; return; }
  const s = {...(setup ? defaults(r.phase) : st.settings), ...r};
  const burns = (st.planDraft || emptyPlan()).map(items => sum(items, p => p.kcal > 0 ? p.kcal : actKcal(p.a, p.int ?? 1, p.min || 60, w)));
  const res = burns.map(b => calc(s, w, b)), max = Math.max(...res.map(x => x.kcal)), rest = calc(s, w, 0), P = PHASES[r.phase];
  box.innerHTML = `<h2>Deine Ziele · ${esc(P.name)}</h2>
    <div class="wk7">${res.map((x, i) => `<div class="${burns[i] ? 't' : ''}"><span>${DOW[i]}</span><b class="n">${f0(x.kcal)}</b><i style="height:${Math.round(18 + 42 * x.kcal / max)}px"></i><small>${burns[i] ? '+' + f0(burns[i]) : 'Ruhe'}</small></div>`).join('')}</div>
    <p class="s">Ruhetag: <b>${f0(rest.kcal)} kcal</b> · Protein ${f0(rest.p)} g · KH ${f0(rest.c)} g · Fett ${f0(rest.f)} g. An Trainingstagen kommen die Kalorien vor allem als Kohlenhydrate dazu, Protein und Fett bleiben gleich.</p>
    <p class="s">Grundumsatz ${f0(rest.bmr)} kcal × Alltag ${f1(NEAT[r.neat].f)} = ${f0(rest.base)} kcal${s.pct ? `, Phase ${s.pct > 0 ? '+' : ''}${f1(s.pct)} %` : ''}${+s.adjust ? `, Autopilot ${sg(s.adjust)} kcal` : ''}. Gerechnet mit ${f1(w)} kg${hasW ? ' (7-Tage-Schnitt)' : ''}.${rest.floored ? ' Untergrenze aus Sicherheitsgründen erreicht.' : ''}</p>`;
}
function formErrs(r) {
  const e = [];
  if (!r.sex) e.push('Geschlecht');
  if (!(r.age >= 16 && r.age <= 99)) e.push('Alter (16 bis 99)');
  if (!(r.height >= 120 && r.height <= 230)) e.push('Größe (120 bis 230 cm)');
  if (!(r.weight >= 35 && r.weight <= 300)) e.push('Gewicht (35 bis 300 kg)');
  if (r.neat == null) e.push('Alltag');
  if (!r.phase) e.push('Phase');
  return e;
}
function onFormInput(ev) {
  const el = ev.target;
  if ($('pErr')?.textContent) { const e = formErrs(readForm($('pf'))); $('pErr').textContent = e.length ? 'Bitte noch ausfüllen: ' + e.join(', ') + '.' : ''; }
  if (el.name === 'phase' && PHASES[el.value]) {
    const P = PHASES[el.value];
    $('pPct').value = fi(P.pct); $('pPkg').value = fi(P.p); $('pFkg').value = fi(P.f);
  }
  updatePreview();
}
function onFormSubmit(ev) {
  ev.preventDefault();
  const setup = st.profDrawn === 'setup', r = readForm($('pf')), errs = formErrs(r);
  if (errs.length) { $('pErr').textContent = 'Bitte noch ausfüllen: ' + errs.join(', ') + '.'; return; }
  $('pErr').textContent = '';
  if (setup && !st.sFresh) return;
  const plan = clone(st.planDraft || emptyPlan());
  const ns = {...(setup ? {...defaults(r.phase), created: todayKey()} : clone(st.settings)), ...r, v: 2, plan, trainDays: plan.map((x, i) => x.length ? i : -1).filter(i => i >= 0)};
  delete ns.sessType; delete ns.sessMin; delete ns.sessKcal;
  setSettings(ns);
  if (setup) { st.view = 'today'; st.profDrawn = null; window.scrollTo(0, 0); toast('Ziele stehen. Trag jetzt dein erstes Essen ein!'); }
  else { st.profDrawn = null; toast('Gespeichert'); }
  render();
}

/* ---------- Sheets ---------- */
let sheetClose = null;
function openSheet(html, init) {
  sheetClose?.();
  const old = $('panel'), panel = old.cloneNode(false);
  old.replaceWith(panel);
  panel.innerHTML = html;
  $('sheet').hidden = false;
  document.body.style.overflow = 'hidden';
  const api = {el: panel, onClose: null, close: null};
  const close = () => { if (sheetClose !== close) return; sheetClose = null; $('sheet').hidden = true; panel.innerHTML = ''; document.body.style.overflow = ''; api.onClose?.(); };
  api.close = close; sheetClose = close;
  init?.(api);
  panel.scrollTop = 0;
  panel.focus({preventScroll: true});
  return api;
}
const sHead = t => `<div class="shead"><h2>${t}</h2><button class="ib" data-act="close" aria-label="Schließen">${I.x}</button></div>`;
const mealSeg = (name, cur) => `<div class="seg" role="radiogroup" aria-label="Mahlzeit">${MEALS.map(([id, l]) => `<label><input type="radio" name="${name}" value="${id}" ${cur === id ? 'checked' : ''}>${l}</label>`).join('')}</div>`;
const nFields = (pre, n = {}) => `<div class="g4">${[['kcal', 'kcal'], ['p', 'Protein g'], ['c', 'KH g'], ['f', 'Fett g']].map(([k, l]) => `<label class="fld">${l}<input class="inp" id="${pre}${k}" inputmode="decimal" value="${n?.[k] != null && n[k] !== '' ? esc(fi(n[k])) : ''}"></label>`).join('')}</div>`;
function readN(pre) {
  const g = k => num($(pre + k)?.value || '', 1000);
  const p = g('p'), c = g('c'), f = g('f');
  let kcal = g('kcal');
  if (!kcal && (p || c || f)) kcal = Math.round(p * 4 + c * 4 + f * 9);
  return {kcal: Math.min(kcal, 950), p: Math.min(p, 100), c: Math.min(c, 100), f: Math.min(f, 100)};
}
const pick = (el, name) => el.querySelector(`input[name="${name}"]:checked`)?.value;
const liveTotal = (n, g) => { const v = eN({g, n}); return `= <b>${f0(v.kcal)} kcal</b> · P ${f0(v.p)} · KH ${f0(v.c)} · F ${f0(v.f)} g`; };

function openManual(text = '') {
  const k = st.day, first = splitParts(text)[0] || '', p = parseLocal(first);
  openSheet(`${sHead('Manuell eintragen')}
    <label class="fld">Name<input class="inp" id="mName" value="${esc(cap(p.raw || ''))}" placeholder="z. B. Proteinriegel"></label>
    <label class="fld">Menge in Gramm<input class="inp" id="mAmt" inputmode="decimal" value="${p.unit === 'g' || p.unit === 'ml' ? esc(fi(p.qty)) : '100'}"></label>
    <div class="fld">Nährwerte je 100 g${nFields('m')}</div>
    <p class="s" id="mTot"></p>
    ${mealSeg('mMeal', st.meal)}
    <label class="tog"><input type="checkbox" id="mSave" checked><span><b>In Meine Lebensmittel merken</b>Beim nächsten Mal reicht der Name.</span></label>
    <p class="status err" id="mErr"></p>
    <button class="btn acc wide big" data-s="go">Eintragen</button>`, api => {
    const upd = () => { $('mTot').innerHTML = liveTotal(readN('m'), num($('mAmt').value, 5e4)); };
    api.el.addEventListener('input', upd); upd();
    api.el.addEventListener('click', ev => {
      if (!ev.target.closest('[data-s="go"]')) return;
      const name = cleanStr($('mName').value, 70), g = num($('mAmt').value, 5e4), n = readN('m');
      if (!name || !(g > 0)) { $('mErr').textContent = 'Bitte Name und Menge angeben.'; return; }
      if (!canEdit(k)) { $('mErr').textContent = 'Deine Daten laden noch. Gleich nochmal versuchen.'; return; }
      let food = null;
      if ($('mSave').checked) food = upsertFood({name: cap(name), n, aliases: [norm(name)], src: 'manual', qty: g, unit: 'g', g, overwrite: true});
      const e = mkEntry({name: food?.name || cap(name), qty: g, unit: 'g', g, n, src: 'manual', food: food?.id, meal: pick(api.el, 'mMeal') || st.meal, txt: `${fi(g)} g ${name}`});
      api.close(); commit(k, [e]);
    });
  });
}
function openEntryMore(id) {
  const k = st.day, d = st.days[k], e = d?.entries?.find(x => x.id === id);
  if (!e) return;
  flushSave();
  const f = e.food ? st.foods[e.food] : null;
  const txt = e.txt || `${e.unit === 'g' ? fi(e.g) + ' g' : e.unit === 'ml' ? fi(e.qty) + ' ml' : fi(e.qty) + ' ' + (UL[e.unit]?.[e.qty === 1 ? 0 : 1] || '')} ${e.name}`;
  let ctl = null;
  openSheet(`${sHead('Eintrag ändern')}
    <p class="s">${esc(SRC[e.src] || 'Eintrag')}${e.note ? ' · ' + esc(e.note) : ''}${f?.source ? ` · <a href="${esc(f.source)}" target="_blank" rel="noopener">Quelle</a>` : ''}</p>
    ${aiOn() ? `<div class="fld">Eingabe ändern und neu nachschlagen<div class="qrow" style="display:flex;gap:8px"><input class="inp" id="eTxt" value="${esc(txt)}"><button class="btn" data-s="re">Neu</button></div><span class="s">Z. B. „2 Eier“ zu „3 große Eier“ ändern. Claude rechnet den Eintrag dann neu.</span></div><p class="status" id="eStat"></p>` : ''}
    <label class="fld">Name<input class="inp" id="eName" value="${esc(e.name)}"></label>
    <label class="fld">Menge in Gramm<input class="inp" id="eAmt" inputmode="decimal" value="${esc(fi(e.g))}"></label>
    <div class="fld">Nährwerte je 100 g${nFields('e', e.n)}</div>
    <p class="s" id="eTot"></p>
    ${f ? '<label class="tog"><input type="checkbox" id="eKeep" checked><span><b>Für künftige Einträge merken</b>Neue Werte gelten auch beim nächsten Mal.</span></label>' : ''}
    ${mealSeg('eMeal', e.meal)}
    <div class="g3" style="grid-template-columns:1fr 1fr"><button class="btn line" data-s="del">Löschen</button><button class="btn acc" data-s="save">Speichern</button></div>`, api => {
    api.onClose = () => ctl?.abort();
    const upd = () => { if ($('eTot')) $('eTot').innerHTML = liveTotal(readN('e'), num($('eAmt').value, 5e4)); };
    api.el.addEventListener('input', upd); upd();
    api.el.addEventListener('click', ev => {
      const b = ev.target.closest('[data-s]'); if (!b) return;
      const dd = dayDoc(k), i = dd.entries.findIndex(x => x.id === id);
      if (i < 0) { api.close(); return; }
      const cur = dd.entries[i];
      if (b.dataset.s === 'del') {
        dd.entries.splice(i, 1); st.editId = null; saveDay(k); api.close(); render();
        toast(`${cur.name} gelöscht`, () => { const d2 = dayDoc(k); d2.entries.splice(Math.min(i, d2.entries.length), 0, cur); saveDay(k); render(); });
        return;
      }
      if (b.dataset.s === 're') {
        const text = cleanStr($('eTxt').value, 120);
        if (!text || ctl) return;
        ctl = new AbortController();
        $('eStat').className = 'status'; $('eStat').innerHTML = '<span class="spin"></span>Claude rechnet neu …';
        const web = st.web && !!st.limits?.webSearch;
        st.sample.json(foodPrompt(text, web, k), {signal: ctl.signal, ...(web ? {webSearch: true} : {})}).then(res => {
          ctl = null;
          const items = normFoods(res, web);
          if (!items.length) { if ($('eStat')) { $('eStat').className = 'status err'; $('eStat').textContent = 'Kein Lebensmittel erkannt. Bitte anders formulieren.'; } return; }
          const d2 = dayDoc(k), j = d2.entries.findIndex(x => x.id === id);
          if (j < 0) { api.close(); return; }
          const old = d2.entries[j], src = web ? 'web' : 'ki';
          const news = items.map((it, n) => {
            const fd = upsertFood({name: it.name, n: it.n, aliases: [it.alias], src, note: it.note, source: it.source, qty: it.qty, unit: it.unit, g: it.g});
            const ne = mkEntry({name: fd.name, qty: it.qty, unit: it.unit, g: it.g, n: fd.n, src, food: fd.id, note: it.note, meal: old.meal, txt: it.input || text});
            if (n === 0) { ne.id = old.id; ne.t = old.t; }
            return ne;
          });
          d2.entries.splice(j, 1, ...news); saveDay(k); api.close(); render();
          toast(`Neu berechnet: ${news.map(x => x.name).join(', ')}`, () => { const d3 = dayDoc(k), ids = new Set(news.map(x => x.id)); const at = d3.entries.findIndex(x => ids.has(x.id)); d3.entries = d3.entries.filter(x => !ids.has(x.id)); d3.entries.splice(at < 0 ? d3.entries.length : at, 0, old); saveDay(k); render(); });
        }).catch(err => { ctl = null; if ($('eStat') && err?.code !== 'cancelled') { $('eStat').className = 'status err'; $('eStat').textContent = aiErr(err); } });
        return;
      }
      const g = num($('eAmt').value, 5e4); if (!(g > 0)) return;
      const n = readN('e'), changedN = ['kcal', 'p', 'c', 'f'].some(x => Math.abs((+n[x] || 0) - (+cur.n[x] || 0)) > 0.05);
      const name = cap(cleanStr($('eName').value, 70)) || cur.name;
      const ne = {...cur, name, g: Math.round(g * 10) / 10, meal: pick(api.el, 'eMeal') || cur.meal, n: changedN ? n : cur.n};
      if (cur.unit === 'g') ne.qty = ne.g; else if (cur.qty > 0 && cur.g > 0) ne.qty = Math.round(ne.g / (cur.g / cur.qty) * 100) / 100;
      if (changedN) ne.note = 'Werte angepasst';
      dd.entries[i] = ne; saveDay(k);
      if (cur.food && st.foods[cur.food] && $('eKeep')?.checked && (changedN || name !== cur.name)) {
        const fo = clone(st.foods[cur.food]);
        if (changedN) { fo.n = n; fo.src = 'manual'; }
        if (name !== cur.name && norm(name) !== norm(fo.name)) { fo.aliases = [...new Set([...(fo.aliases || []), norm(fo.name)])]; fo.name = name; }
        st.foods[cur.food] = fo; buildIndex(); persist('food', fo.id, fo);
      }
      api.close(); render(); toast('Gespeichert');
    });
  });
}
function openActivity(o) {
  const w = o.mode === 'plan' ? formWeight() : curWeight(o.k);
  const cur = o.mode === 'edit' ? spN(st.days[o.k]?.sport?.find(x => x.id === o.id) || {}) : {a: SPORT[o.a] ? o.a : 'kraft-gk', int: 1, min: 60};
  if (o.mode === 'edit' && !cur.id) return;
  const title = o.mode === 'plan' ? `Training am ${DOWL[o.d]}` : o.mode === 'edit' ? esc(cur.name || actName(cur.a)) : 'Training oder Sport';
  openSheet(`${sHead(title)}
    ${GROUPS.map(([g, gl]) => `<div class="ag"><div class="agh">${gl}</div><div class="seg wrap" role="radiogroup" aria-label="${gl}">${Object.entries(SPORT).filter(([, v]) => v.g === g).map(([id, v]) => `<label><input type="radio" name="aA" value="${id}" ${id === cur.a ? 'checked' : ''}>${esc(v.sh || v.t)}</label>`).join('')}</div></div>`).join('')}
    <div class="fld">Dauer in Minuten<div class="mins">${[30, 45, 60, 75, 90].map(m => `<button type="button" class="chip" data-s="min" data-v="${m}">${m}</button>`).join('')}</div><input class="inp" id="aMin" inputmode="numeric" value="${esc(fi(cur.min || 60))}" aria-label="Dauer in Minuten"></div>
    <div class="fld">Intensität<div class="seg" role="radiogroup" aria-label="Intensität">${INT.map((l, i) => `<label><input type="radio" name="aI" value="${i}" ${i === (cur.int ?? 1) ? 'checked' : ''}>${l}</label>`).join('')}</div><span class="s" id="aHint"></span></div>
    <label class="fld">kcal laut Uhr (optional)<input class="inp" id="aK" inputmode="numeric" placeholder="automatisch" value="${cur.own ? esc(fi(cur.kcal)) : o.mode === 'plan' ? '' : ''}"></label>
    <p class="status" id="aTot"></p>
    <button class="btn acc wide big" data-s="go">${o.mode === 'edit' ? 'Speichern' : o.mode === 'plan' ? 'Zum Plan hinzufügen' : 'Hinzufügen'}</button>
    ${o.mode === 'edit' ? '<button class="btn line wide" data-s="del">Löschen</button>' : ''}`, api => {
    const read = () => {
      const a = pick(api.el, 'aA') || 'sonst', int = +(pick(api.el, 'aI') ?? 1), min = Math.round(num($('aMin').value, 1440)), own = Math.round(num($('aK').value, 5000));
      return {a, int, min, own, kcal: own > 0 ? own : actKcal(a, int, min, w)};
    };
    const upd = () => {
      const r = read(), S = SPORT[r.a];
      $('aHint').textContent = S.g === 'kraft' ? KRAFT_INT : S.i ? INT.map((l, i) => `${l}: ${S.i[i]}`).join(' · ') : r.a === 'gehen' ? 'Tipp: Spaziergänge lieber als Schritte eintragen, dann zählen sie nicht doppelt.' : S.d || '';
      $('aTot').innerHTML = `= <b>+${f0(r.kcal)} kcal</b>${r.own ? ' laut Uhr' : ` bei ${f1(w)} kg`}`;
    };
    api.el.addEventListener('input', upd); api.el.addEventListener('change', upd); upd();
    api.el.addEventListener('click', ev => {
      const b = ev.target.closest('[data-s]'); if (!b) return;
      if (b.dataset.s === 'min') { $('aMin').value = b.dataset.v; upd(); return; }
      const r = read();
      if (b.dataset.s === 'del') {
        const d = dayDoc(o.k), i = d.sport.findIndex(x => x.id === o.id);
        if (i >= 0) { const old = d.sport[i]; d.sport.splice(i, 1); saveDay(o.k); toast(`${old.name || actName(old.a)} gelöscht`, () => { dayDoc(o.k).sport.splice(i, 0, old); saveDay(o.k); render(); }); }
        api.close(); render(); return;
      }
      if (!(r.min > 0) && !(r.own > 0)) { $('aTot').textContent = 'Bitte eine Dauer angeben.'; return; }
      if (o.mode === 'plan') {
        const item = {a: r.a, int: r.int, min: r.min || 60, ...(r.own > 0 ? {kcal: r.own} : {})};
        st.planDraft[o.d].push(item); api.close();
        $('planEd').innerHTML = planEdHTML(); updatePreview(); return;
      }
      if (!canEdit(o.k)) { $('aTot').textContent = 'Deine Daten laden noch. Gleich nochmal versuchen.'; return; }
      const d = dayDoc(o.k), full = {a: r.a, int: r.int, min: r.min, kcal: r.kcal, own: r.own > 0, name: actName(r.a)};
      if (o.mode === 'edit') { const i = d.sport.findIndex(x => x.id === o.id); if (i >= 0) { const nx = {...d.sport[i], ...full}; delete nx.main; d.sport[i] = nx; } }
      else d.sport.push({id: newId(), ...full});
      saveDay(o.k); api.close(); render();
      toast(o.mode === 'edit' ? 'Gespeichert' : `${full.name} +${f0(full.kcal)} kcal eingetragen`);
    });
  });
}
function jobById(id) { return st.pending.find(j => j.id === id); }

async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const sc = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas');
  cv.width = Math.round(bmp.width * sc); cv.height = Math.round(bmp.height * sc);
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  bmp.close?.();
  return await new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error('blob')), 'image/jpeg', 0.86));
}
async function onLabelFile(file) {
  if (!file) return;
  if (!aiOn() || !st.limits?.images) { toast('Fotos gehen in dieser Ansicht nicht.'); return; }
  let blob = null;
  try { blob = await shrink(file); } catch { blob = (st.limits.images.mediaTypes || []).includes(file.type) ? file : null; }
  if (!blob) { toast('Das Foto konnte nicht gelesen werden. Bitte JPG oder PNG nehmen.'); return; }
  openLabel(blob, st.day, st.meal);
}
function openLabel(blob, k, meal) {
  const url = URL.createObjectURL(blob), ctl = new AbortController();
  let amtTouched = false;
  openSheet(`${sHead('Etikett lesen')}
    <div style="display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;align-items:center"><img src="${url}" alt="Dein Foto vom Etikett" style="width:96px;height:96px;object-fit:cover;border-radius:12px;border:1px solid var(--line)"><p class="status" id="lStat"><span class="spin"></span>Claude liest das Etikett …</p></div>
    <label class="fld">Produkt<input class="inp" id="lName" placeholder="wird vom Foto gelesen"></label>
    <div class="fld">Nährwerte je 100 g${nFields('l')}</div>
    <label class="fld">Gegessene Menge in Gramm<input class="inp" id="lAmt" inputmode="decimal" value="100"></label>
    <p class="s" id="lTot"></p>
    ${mealSeg('lMeal', meal)}
    <button class="btn acc wide big" data-s="go">Eintragen</button>`, api => {
    api.onClose = () => { ctl.abort(); URL.revokeObjectURL(url); };
    const upd = () => { $('lTot').innerHTML = liveTotal(readN('l'), num($('lAmt').value, 5e4)); };
    api.el.addEventListener('input', ev => { if (ev.target.id === 'lAmt') amtTouched = true; upd(); });
    upd();
    st.sample.json(labelPrompt(''), {images: [blob], signal: ctl.signal}).then(res => {
      if (!$('lStat')) return;
      const n = cleanN(res?.per100);
      if (res?.ok === false || !n) { $('lStat').className = 'status err'; $('lStat').textContent = (cleanStr(res?.note, 100) || 'Keine Nährwerttabelle erkannt') + '. Du kannst die Werte auch selbst eintippen.'; return; }
      $('lStat').className = 'status'; $('lStat').textContent = 'Gelesen. Bitte kurz prüfen.' + (res?.note ? ' ' + cleanStr(res.note, 120) : '');
      if (!$('lName').value) $('lName').value = cap(cleanStr(res?.name, 70));
      for (const x of ['kcal', 'p', 'c', 'f']) $('l' + x).value = fi(n[x]);
      const por = num(res?.portion, 5000);
      if (por > 0 && !amtTouched) $('lAmt').value = fi(por);
      upd();
    }).catch(e => { if (!$('lStat') || e?.code === 'cancelled') return; $('lStat').className = 'status err'; $('lStat').textContent = aiErr(e) || 'Abgebrochen.'; });
    api.el.addEventListener('click', ev => {
      if (!ev.target.closest('[data-s="go"]')) return;
      const name = cap(cleanStr($('lName').value, 70)) || 'Produkt vom Etikett', g = num($('lAmt').value, 5e4), n = readN('l');
      if (!(g > 0) || !(n.kcal > 0 || n.p + n.c + n.f > 0)) { $('lStat').className = 'status err'; $('lStat').textContent = 'Bitte Nährwerte und Menge prüfen.'; return; }
      if (!canEdit(k)) { $('lStat').textContent = 'Deine Daten laden noch. Gleich nochmal versuchen.'; return; }
      const food = upsertFood({name, n, aliases: [norm(name)], src: 'label', qty: g, unit: 'g', g, overwrite: true});
      const e = mkEntry({name: food.name, qty: g, unit: 'g', g, n, src: 'label', food: food.id, meal: pick(api.el, 'lMeal') || meal, txt: `${fi(g)} g ${name}`});
      api.close(); commit(k, [e]);
    });
  });
}

function openSuggest(fresh) {
  const k = st.day, tg = targets(k), tt = totals(k), s = st.settings;
  if (!tg) return;
  const rem = {kcal: tg.kcal - tt.kcal, p: tg.p - tt.p, c: tg.c - tt.c, f: tg.f - tt.f};
  if (rem.kcal < 80 && rem.p < 5) { openSheet(`${sHead('Für heute passt es')}<p>Du hast deine Kalorien und dein Protein erreicht. Wenn du noch Hunger hast: Gemüse, Salat oder ein großes Glas Wasser.</p>`); return; }
  if (!aiOn()) { openSheet(`${sHead('Vorschläge')}<p>Vorschläge brauchen die Freigabe für Claude. Sie erscheint, sobald du etwas über das Eingabefeld nachschlägst.</p>`); return; }
  const ctl = new AbortController();
  let ideas = [];
  openSheet(`${sHead('Was soll ich noch essen?')}
    <p class="s">Noch offen: <b>${rem.kcal >= 0 ? f0(rem.kcal) + ' kcal' : f0(-rem.kcal) + ' kcal drüber'}</b> · Protein ${f0(Math.max(0, rem.p))} g · KH ${f0(Math.max(0, rem.c))} g · Fett ${f0(Math.max(0, rem.f))} g</p>
    <div id="sgBox"><p class="status"><span class="spin"></span>Claude stellt passende Vorschläge zusammen …</p></div>`, api => {
    api.onClose = () => ctl.abort();
    const often = Object.values(st.foods).sort((a, b) => (b.used || 0) - (a.used || 0)).slice(0, 14).map(f => f.name).join(', ');
    const recs = Object.values(st.recipes).slice(0, 8).map(r => { const v = eN({g: r.g / (r.portions || 1), n: r.n}); return `${r.name} (1 Portion: ${f0(v.kcal)} kcal, ${f0(v.p)} g Protein)`; }).join('; ');
    const P = PHASES[s.phase] || PHASES.lean, now = new Date();
    const line = (v, u, l) => v >= 0 ? `${f0(v)} ${u} ${l}` : `${l} bereits ${f0(-v)} ${u} über dem Ziel`;
    const train = [...tg.ps.logged.map(x => x.name || actName(x.a)), ...tg.ps.remaining.map(p => actName(p.a) + ' (noch geplant)')].join(', ');
    const prompt = `Du bist Ernährungscoach in einem Fitness-Tracker. Schlag 3 unterschiedliche, alltagstaugliche Optionen (Snack oder Mahlzeit) vor, mit denen der Nutzer heute die restlichen Makros möglichst gut trifft. Wichtigste Priorität: das Protein-Ziel erreichen, ohne die Kalorien deutlich zu überschreiten.

Phase: ${P.name} · Uhrzeit: ${pad(now.getHours())}:${pad(now.getMinutes())} (${MEAL[st.meal]})
Training heute: ${train || 'Ruhetag'}
Heute noch offen: ${line(rem.kcal, 'kcal', 'Kalorien')}, ${line(rem.p, 'g', 'Protein')}, ${line(rem.c, 'g', 'Kohlenhydrate')}, ${line(rem.f, 'g', 'Fett')}
Vorlieben und No-Gos: ${s.prefs || 'keine Angaben'}
Isst oft: ${often || 'noch keine Daten'}
Eigene Rezepte: ${recs || 'keine'}

Regeln: Lebensmittel aus deutschen Supermärkten, Mengen in Gramm, Nährwerte je 100 g realistisch wie auf deutschen Verpackungen. Eigene Rezepte und oft gegessene Lebensmittel bevorzugen, wenn sie passen. why: ein kurzer Satz.
Antworte nur mit JSON:
{"ideas":[{"title":"Skyr mit Beeren","why":"Viel Protein bei wenig Fett.","items":[{"name":"Skyr","grams":250,"per100":{"kcal":63,"p":11,"c":4,"f":0.2}}]}]}`;
    const show = () => {
      $('sgBox').innerHTML = ideas.length ? ideas.map((it, i) => { const v = sumN(it.items); return `<div class="card" style="display:grid;gap:8px;margin-bottom:10px"><h3 style="font-size:22px">${esc(it.title)}</h3>${it.why ? `<p class="s">${esc(it.why)}</p>` : ''}<p style="margin:0">${it.items.map(x => `${f0(x.g)} g ${esc(x.name)}`).join(' · ')}</p><p class="s"><b>${f0(v.kcal)} kcal</b> · P ${f0(v.p)} · KH ${f0(v.c)} · F ${f0(v.f)} g</p><button class="btn acc" data-s="add" data-i="${i}">${I.plus}Zu ${esc(MEAL[st.meal])} hinzufügen</button></div>`; }).join('') + '<button class="btn line wide" data-s="more">Andere Vorschläge</button>' : '<p class="status err">Keine Vorschläge bekommen. Bitte nochmal versuchen.</p><button class="btn line wide" data-s="more">Nochmal</button>';
    };
    const run = noCache => {
      $('sgBox').innerHTML = '<p class="status"><span class="spin"></span>Claude stellt passende Vorschläge zusammen …</p>';
      st.sample.json(prompt, {signal: ctl.signal, ...(noCache ? {cache: false} : {})}).then(res => {
        if (!$('sgBox')) return;
        ideas = (Array.isArray(res?.ideas) ? res.ideas : []).slice(0, 4).map(it => ({title: cleanStr(it?.title, 60) || 'Vorschlag', why: cleanStr(it?.why, 140), items: (Array.isArray(it?.items) ? it.items : []).slice(0, 6).map(x => ({name: cap(cleanStr(x?.name, 60)), g: Math.round(num(x?.grams, 3000)), n: cleanN(x?.per100)})).filter(x => x.name && x.g > 0 && x.n)})).filter(it => it.items.length);
        show();
      }).catch(e => { if (!$('sgBox') || e?.code === 'cancelled') return; $('sgBox').innerHTML = `<p class="status err">${esc(aiErr(e))}</p><button class="btn line wide" data-s="more">Nochmal</button>`; });
    };
    run(fresh);
    api.el.addEventListener('click', ev => {
      const b = ev.target.closest('[data-s]'); if (!b) return;
      if (b.dataset.s === 'more') { run(true); return; }
      const it = ideas[+b.dataset.i]; if (!it) return;
      if (!canEdit(k)) { toast('Einen Moment, deine Daten laden noch …'); return; }
      const entries = it.items.map(x => { const fd = upsertFood({name: x.name, n: x.n, aliases: [norm(x.name)], src: 'ki', qty: x.g, unit: 'g', g: x.g}); return mkEntry({name: fd.name, qty: x.g, unit: 'g', g: x.g, n: fd.n, src: 'ki', food: fd.id, meal: st.meal, txt: `${x.g} g ${x.name}`}); });
      api.close(); commit(k, entries);
    });
  });
}

function openFood(id) {
  const f = id ? st.foods[id] : null;
  let confirmDel = false;
  openSheet(`${sHead(f ? esc(f.name) : 'Neues Lebensmittel')}
    <label class="fld">Name<input class="inp" id="fName" value="${esc(f?.name || '')}" placeholder="z. B. Skyr natur"></label>
    <div class="fld">Nährwerte je 100 g${nFields('fo', f?.n)}</div>
    ${f && Object.keys(f.units || {}).length ? `<p class="s">Portionen: ${Object.entries(f.units).map(([u, w]) => u === 'ml' ? `1 ml = ${f1(w)} g` : `1 ${esc(UL[u]?.[0] || u)} = ${f0(w)} g`).join(' · ')}</p>` : ''}
    ${f?.aliases?.length ? `<p class="s">Erkennt auch: ${f.aliases.slice(0, 8).map(esc).join(', ')}</p>` : ''}
    ${f?.source ? `<p class="s">Quelle: <a href="${esc(f.source)}" target="_blank" rel="noopener">${esc(f.source.replace(/^https:\/\//, '').slice(0, 60))}</a></p>` : ''}
    <p class="status err" id="foErr"></p>
    <div class="g3" style="grid-template-columns:1fr 1fr">${f ? '<button class="btn line" data-s="del">Löschen</button>' : '<span></span>'}<button class="btn acc" data-s="save">Speichern</button></div>`, api => {
    api.el.addEventListener('click', ev => {
      const b = ev.target.closest('[data-s]'); if (!b) return;
      if (b.dataset.s === 'del') {
        if (!confirmDel) { confirmDel = true; b.textContent = 'Wirklich löschen?'; return; }
        delete st.foods[id]; buildIndex(); persist('food', id, null); api.close(); render(); toast('Gelöscht. Alte Einträge behalten ihre Werte.'); return;
      }
      const name = cap(cleanStr($('fName').value, 70)), n = readN('fo');
      if (!name) { $('foErr').textContent = 'Bitte einen Namen angeben.'; return; }
      if (f) {
        const nf = clone(f); nf.n = n; if (nf.name !== name) { nf.aliases = [...new Set([...(nf.aliases || []), norm(nf.name)])]; nf.name = name; } nf.src = 'manual';
        st.foods[id] = nf; buildIndex(); persist('food', id, nf);
      } else upsertFood({name, n, aliases: [norm(name)], src: 'manual', overwrite: true, touch: false});
      api.close(); render(); toast('Gespeichert');
    });
  });
}
function openRecipe(id) {
  const r = id ? st.recipes[id] : null;
  let items = r ? clone(r.items || []) : [], calcText = r?.text || '', busy = false, confirmDel = false, ctl = null;
  openSheet(`${sHead(r ? esc(r.name) : 'Neues Rezept')}
    <label class="fld">Name<input class="inp" id="rName" value="${esc(r?.name || '')}" placeholder="z. B. Proteinshake"></label>
    <label class="fld">Zutaten<textarea class="inp" id="rText" placeholder="z. B. 30g Whey Vanille, 300ml Milch 1,5%, 1 Banane">${esc(r?.text || '')}</textarea></label>
    <label class="fld" style="max-width:200px">Ergibt Portionen<input class="inp" id="rPor" inputmode="numeric" value="${esc(fi(r?.portions || 1))}"></label>
    <button class="btn line" data-s="calc">Nährwerte berechnen</button>
    <div id="rBox"></div>
    <div class="g3" style="grid-template-columns:1fr 1fr">${r ? '<button class="btn line" data-s="del">Löschen</button>' : '<span></span>'}<button class="btn acc" data-s="save">Speichern</button></div>`, api => {
    api.onClose = () => ctl?.abort();
    const box = () => {
      const tot = sumN(items), g = sum(items, 'g'), por = Math.max(1, Math.round(num($('rPor').value, 50)) || 1), v = {kcal: tot.kcal / por, p: tot.p / por, c: tot.c / por, f: tot.f / por};
      $('rBox').innerHTML = busy ? '<p class="status"><span class="spin"></span>Claude rechnet die Zutaten aus …</p>' : items.length ? `<div class="card" style="display:grid;gap:6px">${items.map((x, i) => { const w = eN(x); return `<div style="display:flex;gap:8px;align-items:center"><span style="flex:1"><b>${esc(x.name)}</b> <span class="s">${f0(x.g)} g</span></span><span class="n" style="font-size:18px">${f0(w.kcal)} kcal</span><button class="ib" data-s="rm" data-i="${i}" aria-label="${esc(x.name)} entfernen" style="width:36px;height:36px">${I.x}</button></div>`; }).join('')}<p class="s" style="border-top:1px solid var(--line);padding-top:8px">Gesamt ${f0(tot.kcal)} kcal · ${f0(g)} g. <b>Je Portion: ${f0(v.kcal)} kcal · P ${f0(v.p)} · KH ${f0(v.c)} · F ${f0(v.f)} g</b></p></div>` : '<p class="s">Trag die Zutaten ein und tippe auf „Nährwerte berechnen“.</p>';
    };
    box();
    api.el.addEventListener('input', ev => { if (ev.target.id === 'rPor') box(); });
    api.el.addEventListener('click', ev => {
      const b = ev.target.closest('[data-s]'); if (!b) return;
      const act = b.dataset.s;
      if (act === 'rm') { items.splice(+b.dataset.i, 1); box(); return; }
      if (act === 'del') { if (!confirmDel) { confirmDel = true; b.textContent = 'Wirklich löschen?'; return; } delete st.recipes[id]; buildIndex(); persist('recipe', id, null); api.close(); render(); toast('Rezept gelöscht'); return; }
      if (act === 'calc') {
        const text = $('rText').value.trim();
        if (!text) return;
        if (!aiOn()) { $('rBox').innerHTML = '<p class="status err">Dafür braucht es die Freigabe für Claude.</p>'; return; }
        busy = true; box(); ctl = new AbortController();
        st.sample.json(foodPrompt(text, false), {signal: ctl.signal}).then(res => {
          busy = false;
          const got = normFoods(res, false);
          items = got.map(x => { const fd = upsertFood({name: x.name, n: x.n, aliases: [x.alias], src: 'ki', qty: x.qty, unit: x.unit, g: x.g, touch: false}); return {name: fd.name, g: x.g, n: fd.n, food: fd.id}; });
          calcText = text;
          if ($('rBox')) { box(); if (!items.length) $('rBox').innerHTML = '<p class="status err">Keine Zutaten erkannt. Bitte anders formulieren.</p>'; }
        }).catch(e => { busy = false; if ($('rBox') && e?.code !== 'cancelled') $('rBox').innerHTML = `<p class="status err">${esc(aiErr(e))}</p>`; });
        return;
      }
      if (act === 'save') {
        const name = cap(cleanStr($('rName').value, 60)), text = $('rText').value.trim(), por = Math.max(1, Math.round(num($('rPor').value, 50)) || 1);
        if (!name) { $('rBox').innerHTML = '<p class="status err">Bitte einen Namen angeben.</p>'; return; }
        if (busy) return;
        if (!items.length || norm(text) !== norm(calcText)) { $('rBox').innerHTML = '<p class="status err">Bitte zuerst „Nährwerte berechnen“ tippen.</p>'; return; }
        const tot = sumN(items), g = sum(items, 'g');
        if (!(g > 0)) return;
        const rid = r?.id || slug(name) || ('r-' + newId());
        const nr = {...(r ? clone(r) : {created: Date.now(), used: 0}), id: rid, name, text, portions: por, items, g: Math.round(g), n: {kcal: Math.round(tot.kcal / g * 1000) / 10, p: Math.round(tot.p / g * 1000) / 10, c: Math.round(tot.c / g * 1000) / 10, f: Math.round(tot.f / g * 1000) / 10}, aliases: [...new Set([...(r?.aliases || []), ...(r && norm(r.name) !== norm(name) ? [norm(r.name)] : [])])]};
        st.recipes[rid] = nr; buildIndex(); persist('recipe', rid, nr);
        api.close(); render(); toast(`${name} gespeichert. Tipp ihn oben einfach als „${name}“ ein.`);
      }
    });
  });
}

/* ---------- Toast ---------- */
let toastT = 0, toastUndo = null, toastEdit = null;
function toast(msg, undo, edit) {
  if (!msg) return;
  const el = $('toast');
  el.innerHTML = `<span>${esc(msg)}</span>${edit ? '<button data-act="toastEdit">Ändern</button>' : ''}${undo ? '<button data-act="undo">Rückgängig</button>' : ''}`;
  el.hidden = false; toastUndo = undo || null; toastEdit = edit || null;
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.hidden = true; toastUndo = toastEdit = null; }, undo || edit ? 7000 : 3800);
}

/* ---------- Training: Übungen, Abdeckung, Animation ---------- */
const EXI = Object.fromEntries(EX.map(e => [e.id, e]));
const PARTN = Object.fromEntries(GROUPS_T.flatMap(g => g.parts.map(([p, n]) => [g.id + '.' + p, n])));
const PART_TOTAL = Object.keys(PARTN).length;
const GRPN = Object.fromEntries(GROUPS_T.map(g => [g.id, g.n]));
const tagN = (e, p) => ['bizeps', 'trizeps'].includes(grpOf(p)) && grpOf(p) !== grpOf(e.parts[0]) ? `${GRPN[grpOf(p)]} · ${PARTN[p]}` : PARTN[p];
const TEQ = ['gym', 'home', 'body'];
const grpOf = p => p.split('.')[0];
const eqOk = (e, f) => f === 'gym' ? e.eq.includes('gym') : f === 'home' ? e.eq.includes('home') || e.eq.includes('body') : e.eq.includes('body');
const eqLbl = e => e.eq.includes('body') ? 'Ohne Geräte' : e.eq.includes('home') ? 'Kurzhanteln' : 'Studio';
const exOf = d => [...new Set((Array.isArray(d?.ex) ? d.ex : []).filter(id => typeof id === 'string' && EXI[id]))];
const tEqNow = () => TEQ.includes(st.settings?.trainEq) ? st.settings.trainEq : 'gym';
const ytUrl = e => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(e.n + ' Übung richtig ausführen');
const NECK_TIP = 'Nacken nur mit wenig Gewicht und langsam trainieren, ohne Ruck. Bei Schmerzen, Schwindel oder Kribbeln sofort aufhören.';
function weekCover() {
  const [a] = weekRange(0), t = todayKey(), cov = {};
  for (let i = 0; i < 7; i++) {
    const k = addDays(a, i);
    if (k > t) break;
    for (const id of exOf(st.days[k])) for (const p of EXI[id].parts) if (!cov[p] || cov[p] < k) cov[p] = k;
  }
  return cov;
}
function groupEx(gid, f) {
  const list = EX.filter(e => eqOk(e, f) && e.parts.some(p => grpOf(p) === gid));
  return [...list.filter(e => grpOf(e.parts[0]) === gid), ...list.filter(e => grpOf(e.parts[0]) !== gid)];
}
function guessKraft(ids) {
  const G = new Set(ids.flatMap(id => EXI[id] ? EXI[id].parts.map(grpOf) : []).filter(g => g !== 'core' && g !== 'nacken'));
  const only = arr => [...G].every(g => arr.includes(g));
  if (!G.size) return 'kraft-gk';
  if (only(['bizeps', 'trizeps']) || (G.has('bizeps') && G.has('trizeps') && only(['bizeps', 'trizeps', 'schulter']))) return 'kraft-arme';
  if (only(['brust', 'schulter', 'trizeps'])) return 'kraft-push';
  if (only(['ruecken', 'bizeps'])) return 'kraft-pull';
  return 'kraft-ok';
}
function setHTML(el, html) {
  if (el._h === html) return;
  const a = document.activeElement, d = el.contains(a) ? a.dataset : null;
  const sel = d?.act ? `[data-act="${cssq(d.act)}"]${d.v ? `[data-v="${cssq(d.v)}"]` : ''}${d.id ? `[data-id="${cssq(d.id)}"]` : ''}` : null;
  el.innerHTML = html; el._h = html;
  if (sel) el.querySelector(sel)?.focus({preventScroll: true});
}

/* Animation: läuft nur für sichtbare Karten, im Takt von ~30 Bildern pro Sekunde */
const anim = {io: null, vis: new Map(), raf: 0, last: 0, t0: performance.now(), reduce: false, on: new Set(), frozen: new Map(), shift: new Map()};
try { anim.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch {}
const xOff = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 2400; };
const xPlaying = id => !anim.frozen.has(id) && (!anim.reduce || anim.on.has(id));
const xNow = (id, now = performance.now()) => Math.max(0, now - anim.t0 + xOff(id) + (anim.shift.get(id) || 0));
const xGhost = e => `<g opacity=".28">${figFrame(e, e.f[0])}</g>${figFrame(e, e.f[1])}`;
function xStatic(e) {
  if (xPlaying(e.id)) return figFrame(e, poseAt(e, xNow(e.id)));
  if (anim.frozen.has(e.id)) return figFrame(e, poseAt(e, anim.frozen.get(e.id)));
  return xGhost(e);
}
function xTick(now) {
  anim.raf = 0;
  if (st.view !== 'train' || document.hidden) return;
  const paint = now - anim.last >= 32;
  if (paint) anim.last = now;
  let any = false;
  for (const [el, e] of anim.vis) {
    if (!el.isConnected || !xPlaying(e.id)) continue;
    any = true;
    if (paint) { const g = el.querySelector('.fg'); if (g) g.innerHTML = figFrame(e, poseAt(e, xNow(e.id, now))); }
  }
  if (any) anim.raf = requestAnimationFrame(xTick);
}
function xKick() { if (!anim.raf && anim.vis.size && st.view === 'train' && !document.hidden) anim.raf = requestAnimationFrame(xTick); }
function xObserve(box) {
  anim.vis.clear();
  const els = box.querySelectorAll('.xfig');
  if (!('IntersectionObserver' in self)) { for (const el of els) anim.vis.set(el, EXI[el.dataset.id]); xKick(); return; }
  anim.io ||= new IntersectionObserver(list => {
    for (const en of list) {
      const e = EXI[en.target.dataset.id];
      if (en.isIntersecting && e && en.target.isConnected) anim.vis.set(en.target, e); else anim.vis.delete(en.target);
    }
    xKick();
  }, {rootMargin: '120px 0px'});
  anim.io.disconnect();
  for (const el of els) anim.io.observe(el);
}
function xCard(e) {
  const p = xPlaying(e.id), floor = e.nofloor ? '' : `<line x1="0" y1="${FL}" x2="240" y2="${FL}" class="fl"/>`;
  const props = e.props ? (e.z ? `<g transform="translate(120 ${FL}) scale(${e.z}) translate(-120 -${FL})">${e.props}</g>` : e.props) : '';
  return `<article class="xc" id="x-${e.id}">
<button type="button" class="xfig" data-act="xPlay" data-id="${e.id}" aria-label="Animation ${esc(e.n)} ${p ? 'anhalten' : 'abspielen'}"><svg viewBox="0 0 240 180" class="fig" aria-hidden="true" focusable="false">${floor}${props}<g class="fg">${xStatic(e)}</g></svg><span class="pp">${p ? I.pause : I.play}</span>${e.note ? `<span class="cap">${esc(e.note)}</span>` : ''}</button>
<div class="xb"><h3>${esc(e.n)}</h3>
<div class="xmeta">${e.parts.map(q => `<span class="xt" data-p="${q}">${esc(tagN(e, q))}</span>`).join('')}<span class="xt eqt">${eqLbl(e)}</span></div>
<p class="xreps">Empfehlung<b>${esc(e.reps)}</b></p>
<ul class="xcues">${e.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
${e.alt ? `<p class="xalt">${esc(e.alt)}</p>` : ''}${e.tip ? `<p class="xwarn">${NECK_TIP}</p>` : ''}
<div class="xbtns"><button type="button" class="btn line tg" data-act="xDone" data-id="${e.id}" aria-pressed="false">${I.check}Heute gemacht</button><a class="btn line" href="${esc(ytUrl(e))}" target="_blank" rel="noopener noreferrer">${I.vid}Video ansehen</a></div>
</div></article>`;
}
function drawTrain() {
  const t = todayKey(), cov = weekCover(), f = tEqNow(), todayEx = exOf(st.days[t]);
  if (!GROUPS_T.some(g => g.id === st.tGroup)) st.tGroup = (GROUPS_T.find(g => g.parts.some(([p]) => !cov[g.id + '.' + p])) || GROUPS_T[0]).id;
  const g = GROUPS_T.find(x => x.id === st.tGroup);
  for (const b of $('tEq').children) b.setAttribute('aria-checked', b.dataset.v === f ? 'true' : 'false');
  const tg = todayEx.length && st.settings ? targets(t) : null;
  const kraft = !tg || [...tg.ps.logged, ...tg.ps.remaining].some(x => SPORT[x.a]?.g === 'kraft');
  setHTML($('tHint'), kraft ? '' : '<div class="note"><span>Deine Übungen zählen für die Abdeckung. Damit die Kalorien stimmen, trag heute auch die Trainingseinheit ein.</span><span class="sp"><button type="button" class="chip dark" data-act="xUnit">Einheit eintragen</button></span></div>');
  const [wa, we] = weekRange(0), n = Object.keys(cov).length;
  const tiles = GROUPS_T.map(x => {
    const c = x.parts.filter(([p]) => cov[x.id + '.' + p]).length, full = c === x.parts.length;
    return `<button type="button" class="gt${full ? ' full' : ''}" data-act="tGrp" data-v="${x.id}" aria-pressed="${x.id === g.id}" aria-label="${x.n}: ${c} von ${x.parts.length} Partien"><b>${x.n}</b><span class="r"><span class="segs" aria-hidden="true">${x.parts.map(([p]) => `<i${cov[x.id + '.' + p] ? ' class="on"' : ''}></i>`).join('')}</span><span class="c">${full ? I.check : ''}${c}/${x.parts.length}</span></span></button>`;
  }).join('');
  setHTML($('tCov'), `<div class="card cov"><div class="covh"><b class="n">${n}<small>/${PART_TOTAL}</small></b><span>Muskelpartien diese Woche trainiert<small>${fmtShort(wa)} bis ${fmtShort(we)}${todayEx.length ? ` · heute ${todayEx.length} ${todayEx.length === 1 ? 'Übung' : 'Übungen'} abgehakt` : ''}</small></span></div><div class="gtg">${tiles}</div></div>`);
  const list = groupEx(g.id, f), done = g.parts.filter(([p]) => cov[g.id + '.' + p]).length;
  const miss = e => e.parts.filter(p => !cov[p]).length;
  const rows = g.parts.map(([p, name]) => {
    const key = g.id + '.' + p, k = cov[key];
    if (k) return `<div class="prt on"><span class="pi">${I.check}</span><span class="pn">${esc(name)}</span><span class="pd">${k === t ? 'heute' : DOW[dow(k)]}</span></div>`;
    const sug = list.filter(e => e.parts.includes(key)).sort((a, b) => miss(b) - miss(a)).slice(0, 2);
    return `<div class="prt"><span class="pi"></span><span class="pn">${esc(name)}<small>Fehlt noch${sug.length ? ' · z. B. ' + sug.map(e => `<button type="button" class="lnk" data-act="xJump" data-id="${e.id}">${esc(e.n)}</button>`).join(' oder ') : ''}</small></span></div>`;
  }).join('');
  setHTML($('tGrp'), `<div class="ghd"><h2>${g.n}</h2><span class="s">${done === g.parts.length ? 'Diese Woche komplett abgedeckt' : `${done} von ${g.parts.length} Partien diese Woche`}</span></div><div class="plist">${rows}</div><p class="xlegend"><i></i>Orange markiert die Muskeln, die arbeiten. Tippe auf eine Animation, um sie anzuhalten.</p>`);
  const box = $('tCards'), sig = g.id + '|' + f;
  if (box.dataset.sig !== sig) {
    const nx = GROUPS_T[(GROUPS_T.indexOf(g) + 1) % GROUPS_T.length];
    box.innerHTML = list.map(xCard).join('') + `<button type="button" class="btn line wide nextg" data-act="tGrp" data-v="${nx.id}" data-top="1">Weiter mit ${nx.n}${I.right}</button>`;
    box.dataset.sig = sig;
    xObserve(box);
  }
  for (const el of box.querySelectorAll('.xt[data-p]')) el.classList.toggle('on', !!cov[el.dataset.p]);
  for (const b of box.querySelectorAll('[data-act=xDone]')) b.setAttribute('aria-pressed', todayEx.includes(b.dataset.id) ? 'true' : 'false');
  xKick();
}

/* ---------- Aktionen ---------- */
function go(v) { flushSave(); st.view = v; st.profDrawn = null; if (v !== 'today') st.editId = null; window.scrollTo(0, 0); render(); }
function planAct(b, fn) {
  const k = st.day, i = +b.dataset.i;
  if (!canEdit(k)) { toast('Einen Moment, deine Daten laden noch …'); return; }
  const tg = targets(k); if (!tg) return;
  fn(k, i, tg, dayDoc(k));
}
const ACT = {
  go: b => go(b.dataset.v),
  day: b => { flushSave(); st.editId = null; st.day = addDays(st.day, +b.dataset.v); ensureDay(st.day); render(); },
  today: () => { flushSave(); st.editId = null; st.day = todayKey(); render(); },
  openDay: b => { st.day = b.dataset.v; ensureDay(st.day); go('today'); },
  meal: b => { st.meal = b.dataset.v; st.mealPicked = Date.now(); render(); },
  mealAdd: b => { st.meal = b.dataset.v; st.mealPicked = Date.now(); render(); const q = $('q'); q.scrollIntoView({block: 'center', behavior: 'smooth'}); q.focus({preventScroll: true}); },
  web: () => { st.web = !st.web; render(); },
  label: () => $('file').click(),
  manual: () => openManual($('q').value),
  quick: b => quickAdd(b.dataset.t, b.dataset.id),
  entry: b => { flushSave(); st.editId = st.editId === b.dataset.id ? null : b.dataset.id; render(); },
  qtyStep: b => {
    const e = curEntry(); if (!e) return;
    const cur = qtyVal(e), isW = e.unit === 'g' || e.unit === 'ml';
    const step = isW ? (cur < 50 ? 5 : cur < 300 ? 10 : 25) : (['portion', 'el', 'tl'].includes(e.unit) || cur < 1 ? 0.5 : 1);
    const nq = Math.max(step, Math.round((cur + +b.dataset.v * step) / step) * step);
    if (setQty(e, nq)) { if ($('edQty')) $('edQty').value = fi(qtyVal(e)); patchEntry(e); saveSoon(st.day); }
  },
  moveTo: b => { const e = curEntry(); if (!e || e.meal === b.dataset.v) return; flushSave(); moveEntry(e.id, b.dataset.v); },
  entryDel: () => {
    const k = st.day, d = st.days[k], i = d?.entries?.findIndex(e => e.id === st.editId) ?? -1;
    if (i < 0) return;
    const old = d.entries[i];
    d.entries.splice(i, 1); st.editId = null; flushSave(); saveDay(k); render();
    toast(`${old.name} gelöscht`, () => { const d2 = dayDoc(k); d2.entries.splice(Math.min(i, d2.entries.length), 0, old); saveDay(k); render(); });
  },
  entryMore: () => { if (st.editId) openEntryMore(st.editId); },
  entryDone: () => { flushSave(); st.editId = null; render(); },
  train: () => $('sportBox').scrollIntoView({block: 'start', behavior: 'smooth'}),
  suggest: () => openSuggest(false),
  actAdd: () => openActivity({mode: 'add', k: st.day}),
  actEdit: b => openActivity({mode: 'edit', k: st.day, id: b.dataset.id}),
  planDone: b => planAct(b, (k, i, tg, d) => {
    const p = tg.ps.remaining.find(x => x.i === i); if (!p) return;
    const x = {id: newId(), a: p.a, int: p.int ?? 1, min: p.min, kcal: p.kcal, own: false, name: actName(p.a), pi: i, pa: p.a};
    d.sport.push(x); saveDay(k); render();
    toast(`${x.name} erledigt · +${f0(x.kcal)} kcal`, () => { const dd = dayDoc(k); dd.sport = dd.sport.filter(y => y.id !== x.id); saveDay(k); render(); });
  }),
  planSkip: b => planAct(b, (k, i, tg, d) => {
    const p = tg.ps.remaining.find(x => x.i === i); if (!p) return;
    d.skip = [...new Set([...(d.skip || []), i])]; saveDay(k); render();
    toast(`${actName(p.a)} fällt aus`, () => { const dd = dayDoc(k); dd.skip = (dd.skip || []).filter(y => y !== i); saveDay(k); render(); });
  }),
  planUnskip: b => planAct(b, (k, i, tg, d) => {
    if (d.training === false) { d.skip = planFor(k).map(p => p.i); d.training = null; }
    d.skip = (d.skip || []).filter(y => y !== i); saveDay(k); render();
  }),
  planAdd: b => openActivity({mode: 'plan', d: +b.dataset.d}),
  planDel: b => { const d = +b.dataset.d, j = +b.dataset.j; st.planDraft?.[d]?.splice(j, 1); $('planEd').innerHTML = planEdHTML(); updatePreview(); },
  jobCancel: b => jobById(b.dataset.id)?.ctl?.abort(),
  jobRetry: b => { const j = jobById(b.dataset.id); if (j && aiOn()) runJob(j); },
  jobManual: b => { const j = jobById(b.dataset.id); if (!j) return; st.pending = st.pending.filter(x => x !== j); render(); openManual(j.text); },
  jobDrop: b => { st.pending = st.pending.filter(x => x.id !== b.dataset.id); render(); },
  undo: () => { const u = toastUndo; $('toast').hidden = true; toastUndo = toastEdit = null; u?.(); },
  toastEdit: () => { const f = toastEdit; $('toast').hidden = true; toastUndo = toastEdit = null; f?.(); },
  close: () => sheetClose?.(),
  wSave: () => saveWeight(),
  stSave: () => saveSteps(),
  adjUndo: () => { const s = clone(st.settings), L = s.adjLog?.[0]; if (!L) return; s.adjust = (+s.adjust || 0) - (L.delta || 0); s.adjLog[0] = {...L, undone: L.delta, delta: 0, seen: true}; setSettings(s); toast('Anpassung zurückgenommen'); },
  adjOk: () => { const s = clone(st.settings); if (!s.adjLog?.[0]) return; s.adjLog[0].seen = true; setSettings(s); },
  adjReset: () => { const s = clone(st.settings); if (!s.adjust) return; s.adjLog = [{d: todayKey(), delta: 0, rate: null, reset: true, seen: true}, ...(s.adjLog || [])].slice(0, 12); s.adjust = 0; setSettings(s); st.restorePf = formRaw($('pf')); st.profDrawn = null; render(); toast('Autopilot-Anpassung auf 0 gesetzt'); },
  wk: b => { st.weekOff = Math.min(0, st.weekOff + +b.dataset.v); render(); },
  review: () => runReview(),
  ftab: b => { st.foodTab = b.dataset.v; render(); },
  food: b => openFood(b.dataset.id),
  recipe: b => openRecipe(b.dataset.id),
  newItem: () => st.foodTab === 'foods' ? openFood(null) : openRecipe(null),
  tEq: b => { const v = b.dataset.v; if (!st.settings || !TEQ.includes(v) || tEqNow() === v) return; const s = clone(st.settings); s.trainEq = v; setSettings(s); },
  tGrp: b => { if (!GROUPS_T.some(g => g.id === b.dataset.v)) return; st.tGroup = b.dataset.v; drawTrain(); if (b.dataset.top) $('tGrp').scrollIntoView({block: 'start', behavior: anim.reduce ? 'auto' : 'smooth'}); },
  xPlay: b => {
    const id = b.dataset.id, e = EXI[id]; if (!e) return;
    if (xPlaying(id)) { anim.frozen.set(id, xNow(id)); anim.on.delete(id); }
    else {
      const fz = anim.frozen.get(id); anim.frozen.delete(id);
      if (anim.reduce) anim.on.add(id);
      if (fz != null) anim.shift.set(id, (anim.shift.get(id) || 0) + fz - xNow(id));
    }
    const p = xPlaying(id);
    b.setAttribute('aria-label', `Animation ${e.n} ${p ? 'anhalten' : 'abspielen'}`);
    b.querySelector('.pp').innerHTML = p ? I.pause : I.play;
    if (!p) b.querySelector('.fg').innerHTML = xStatic(e);
    anim.vis.set(b, e); xKick();
  },
  xDone: b => {
    const id = b.dataset.id, e = EXI[id], k = todayKey();
    if (!e) return;
    if (!canEdit(k)) { toast('Einen Moment, deine Daten laden noch …'); return; }
    const before = weekCover(), d = dayDoc(k), list = exOf(d), on = list.includes(id);
    d.ex = on ? list.filter(x => x !== id) : [...list, id];
    saveDay(k); render();
    if (on) return;
    const neu = e.parts.filter(p => !before[p]).map(p => PARTN[p]);
    toast(neu.length ? `Neu abgedeckt: ${neu.join(', ')}` : `${e.n} abgehakt`, () => { const dd = dayDoc(k); dd.ex = exOf(dd).filter(x => x !== id); saveDay(k); render(); });
  },
  xJump: b => {
    const el = $('x-' + b.dataset.id); if (!el) return;
    el.scrollIntoView({block: 'start', behavior: anim.reduce ? 'auto' : 'smooth'});
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 1600);
  },
  xUnit: () => openActivity({mode: 'add', k: todayKey(), a: guessKraft(exOf(st.days[todayKey()]))}),
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const fn = ACT[b.dataset.act];
  if (fn) { ev.preventDefault(); fn(b, ev); }
});
$('addForm').addEventListener('submit', ev => {
  ev.preventDefault();
  const q = $('q');
  if (!q.value.trim()) { q.focus(); return; }
  if (!st.mealPicked || Date.now() - st.mealPicked > 30 * 60e3) if (st.day === todayKey()) st.meal = mealByTime();
  if (addText(q.value)) { q.value = ''; if (matchMedia('(pointer: coarse)').matches) q.blur(); }
});
$('meals').addEventListener('input', ev => {
  if (ev.target.id !== 'edQty') return;
  const e = curEntry();
  if (e && setQty(e, num(ev.target.value, 1e5))) { patchEntry(e); saveSoon(st.day); }
});
$('meals').addEventListener('focusout', ev => { if (ev.target.id === 'edQty') { flushSave(); setTimeout(render, 0); } });
$('file').addEventListener('change', ev => { const f = ev.target.files?.[0]; ev.target.value = ''; onLabelFile(f); });
$('fq').addEventListener('input', ev => { st.foodQ = ev.target.value; drawFoods(); });
$('pf').addEventListener('input', onFormInput);
$('pf').addEventListener('change', onFormInput);
$('pf').addEventListener('submit', onFormSubmit);
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { if (drag.active) dragEnd(false); else if (sheetClose) sheetClose(); }
  if (ev.key === 'Enter' && ev.target.id === 'wIn') { ev.preventDefault(); saveWeight(); }
  if (ev.key === 'Enter' && ev.target.id === 'stIn') { ev.preventDefault(); saveSteps(); }
  if (ev.key === 'Enter' && ev.target.id === 'edQty') { ev.preventDefault(); ev.target.blur(); }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { flushSave(); st.leftAt = todayKey(); return; }
  const t = todayKey();
  if (st.leftAt && st.leftAt !== t) { if (st.day === st.leftAt) st.day = t; st.checked = false; autoCheck(); }
  if (!st.mealPicked || Date.now() - st.mealPicked > 30 * 60e3) st.meal = mealByTime();
  render();
});

/* ---------- Start ---------- */
const hot = self.claude?.hot;
function snap() {
  const o = {view: st.view, day: st.day, meal: st.meal, web: st.web, weekOff: st.weekOff, foodTab: st.foodTab, q: $('q').value, fq: $('fq').value, editId: st.editId, tGroup: st.tGroup};
  if (st.profDrawn) o.pf = formRaw($('pf'));
  return o;
}
function start(data) {
  data = data || {};
  if (['today', 'week', 'train', 'foods', 'profile'].includes(data.view)) st.view = data.view;
  if (GROUPS_T.some(g => g.id === data.tGroup)) st.tGroup = data.tGroup;
  if (/^\d{4}-\d\d-\d\d$/.test(data.day || '')) st.day = data.day;
  if (MEAL[data.meal]) st.meal = data.meal;
  st.web = !!data.web; st.weekOff = Math.min(0, +data.weekOff || 0);
  if (data.foodTab === 'recipes') st.foodTab = 'recipes';
  if (data.q) $('q').value = String(data.q);
  if (data.fq) { $('fq').value = String(data.fq); st.foodQ = String(data.fq); }
  if (typeof data.editId === 'string') st.editId = data.editId;
  if (data.pf && typeof data.pf === 'object') st.restorePf = data.pf;
  try { hot?.snapshot?.(snap); } catch {}
  render();
  initStore();
  initAI();
}
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
}
</script>
</body>
</html>
