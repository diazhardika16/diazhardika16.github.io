/* Musik latar lo-fi: 2 lagu bergantian terus-menerus, bisa dimatikan. */
(function(){
var L=["lofi-1.mp3","lofi-2.mp3"],K="lofiOff",S="lofiState";
var off=false;try{off=localStorage.getItem(K)==="1"}catch(e){}
var st={i:0,t:0};try{st=JSON.parse(sessionStorage.getItem(S))||st}catch(e){}
var a=new Audio();a.preload="auto";a.volume=.35;a.playsInline=true;
var i=st.i%L.length,fails=0,b;
function load(n){i=n%L.length;a.src=L[i]}
a.addEventListener("ended",function(){load(i+1);try{sessionStorage.setItem(S,JSON.stringify({i:i,t:0}))}catch(e){}go()});
a.addEventListener("error",function(){fails++;if(fails>=L.length){if(b)b.remove();return}load(i+1);go()});
a.addEventListener("loadedmetadata",function(){if(st.t&&!a._r){a._r=1;try{if(st.t<a.duration-2)a.currentTime=st.t}catch(e){}}});
setInterval(function(){if(!a.paused)try{sessionStorage.setItem(S,JSON.stringify({i:i,t:a.currentTime}))}catch(e){}},2000);
function paint(){if(!b)return;var on=!off&&!a.paused||!off;b.textContent=off?"🔇 Lo-fi":"🔊 Lo-fi";b.setAttribute("aria-pressed",off?"false":"true");b.setAttribute("aria-label",off?"Nyalakan musik latar":"Matikan musik latar");b.title=off?"Nyalakan musik latar":"Matikan musik latar"}
function go(){if(off)return;var p=a.play();if(p&&p.catch)p.catch(function(){arm()})}
var armed=false;
function arm(){if(armed)return;armed=true;var f=function(){document.removeEventListener("pointerdown",f,true);document.removeEventListener("keydown",f,true);document.removeEventListener("touchstart",f,true);armed=false;go()};
document.addEventListener("pointerdown",f,true);document.addEventListener("keydown",f,true);document.addEventListener("touchstart",f,true)}
function init(){
 var s=document.createElement("style");s.textContent=".lofi-btn{position:fixed;left:1rem;bottom:calc(1rem + env(safe-area-inset-bottom,0px));z-index:30;padding:.7rem 1.1rem;border-radius:99px;border:2px solid #0c0a09;background:#0c0a09;color:#fff;font:700 .95rem Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px #0005}.lofi-btn:focus-visible{outline:3px solid #2c5fd6;outline-offset:3px}";document.head.appendChild(s);
 b=document.createElement("button");b.type="button";b.className="lofi-btn";b.setAttribute("translate","no");
 b.onclick=function(){off=!off;try{localStorage.setItem(K,off?"1":"0")}catch(e){}if(off)a.pause();else go();paint()};
 document.body.appendChild(b);paint();
 var m=document.getElementById("m-btn");if(m)m.addEventListener("click",function(){if(!off&&!a.paused){a.pause();a._byPanel=1}else if(a._byPanel&&!off){a._byPanel=0;go()}});
 load(i);if(!off)go();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
