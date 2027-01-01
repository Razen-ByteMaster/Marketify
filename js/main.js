(function(){
"use strict";
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Header scroll state
var header = document.getElementById("header");
function onScroll(){ header.classList.toggle("scrolled", window.scrollY > 24); }
window.addEventListener("scroll", onScroll, {passive:true}); onScroll();

// Mobile menu
var burger = document.getElementById("burger"), nav = document.getElementById("mainNav");
burger.addEventListener("click", function(){
  var open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
nav.addEventListener("click", function(e){ if(e.target.tagName==="A"){ nav.classList.remove("open"); burger.setAttribute("aria-expanded","false"); }});

// Reveal on scroll + process line + counters
var io = new IntersectionObserver(function(entries){
  entries.forEach(function(en){
    if(!en.isIntersecting) return;
    en.target.classList.add("in");
    if(en.target.classList.contains("steps")) en.target.classList.add("drawn");
    var c = en.target.querySelector && en.target.querySelector(".count");
    (en.target.classList.contains("stat") ? [en.target.querySelector(".count")] : []).forEach(function(el){ if(el) countUp(el); });
    io.unobserve(en.target);
  });
},{threshold:.12});
document.querySelectorAll(".reveal,.steps").forEach(function(el){ io.observe(el); });

function countUp(el){
  if(el.dataset.done) return; el.dataset.done = 1;
  var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec||"0",10), suf = el.dataset.suffix||"";
  if(reduced){ el.textContent = to.toFixed(dec)+suf; return; }
  var start = null, dur = 1600;
  function tick(ts){
    if(!start) start = ts;
    var p = Math.min((ts-start)/dur, 1), e = 1-Math.pow(1-p,3);
    el.textContent = (to*e).toFixed(dec)+suf;
    if(p<1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
document.querySelectorAll(".stat").forEach(function(s){ io.observe(s); });

// Scrollspy
var links = document.querySelectorAll(".main-nav a:not(.nav-cta-m)");
var spy = new IntersectionObserver(function(entries){
  entries.forEach(function(en){
    if(en.isIntersecting){
      links.forEach(function(a){ a.classList.toggle("active", a.getAttribute("href")==="#"+en.target.id); });
    }
  });
},{rootMargin:"-40% 0px -55% 0px"});
["work","services","about","impact"].forEach(function(id){ var s=document.getElementById(id); if(s) spy.observe(s); });

// The 3D hero object and its pointer interaction are handled by js/hero-3d.js.

// Card lightbox
var lb = document.getElementById("lightbox"), lbImg=document.getElementById("lbImg"),
    lbT=document.getElementById("lbTitle"), lbS=document.getElementById("lbSub");
function openLb(card){
  lbImg.src = card.dataset.img; lbT.textContent = card.dataset.title; lbS.textContent = card.dataset.sub;
  lb.classList.add("open"); lb.setAttribute("aria-hidden","false"); document.body.style.overflow="hidden";
}
function closeLb(){ lb.classList.remove("open"); lb.setAttribute("aria-hidden","true"); document.body.style.overflow=""; }
document.querySelectorAll(".card").forEach(function(card){
  card.addEventListener("click", function(){ openLb(card); });
  card.addEventListener("keydown", function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); openLb(card);} });
});
lb.querySelector(".lb-close").addEventListener("click", closeLb);
lb.addEventListener("click", function(e){ if(e.target===lb) closeLb(); });
document.addEventListener("keydown", function(e){ if(e.key==="Escape"){ closeLb(); nav.classList.remove("open"); }});
})();
