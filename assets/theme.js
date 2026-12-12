/* Tab Hành chính: chọn giao diện 1 (Dark Bento) / 2 (Apple Glass). Lưu chung khoá với Bộ hồ sơ. */
(function(){
'use strict';
const K = 'bhs-theme', get = () => { try { return localStorage.getItem(K) || '1'; } catch(e){ return '1'; } };
const set = t => { document.body.dataset.t = t; try { localStorage.setItem(K, t); } catch(e){} document.querySelectorAll('[data-theme-pick]').forEach(b => b.classList.toggle('on', b.dataset.themePick === t)); };
set(get());
const top = document.querySelector('header.top'); if (!top) return;
const box = top.querySelector('.top-r') || top;
if (!document.getElementById('gear')){ const b = document.createElement('button'); b.id = 'gear'; b.type = 'button'; b.className = 'pill gearb'; b.textContent = '⚙ Cài đặt'; b.setAttribute('aria-haspopup', 'dialog'); box.insertBefore(b, box.firstChild); }
function modal(){
  let m = document.getElementById('setModal'); if (m){ m.hidden = false; return; }
  m = document.createElement('div'); m.id = 'setModal'; m.className = 'tmodal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Cài đặt');
  m.innerHTML = '<div class="tbox"><h2>Cài đặt</h2><p>Chọn giao diện cho cả web. Lưu trên máy bạn.</p><div class="tthm">' +
    '<button type="button" data-theme-pick="1"><span class="tpv t1"><i></i><i></i><i></i></span><b>1. Dark Bento</b><small>Tối, phẳng, viền mảnh</small></button>' +
    '<button type="button" data-theme-pick="2"><span class="tpv t2"><i></i><i></i><i></i></span><b>2. Apple Glass</b><small>Kính mờ, nền nhiều màu</small></button></div>' +
    '<a class="tlink" href="hoso/#bm">Bảo mật (Bộ hồ sơ) →</a><button type="button" class="tclose" data-close>Xong</button></div>';
  document.body.appendChild(m); set(get());
  m.addEventListener('click', e => { const t = e.target.closest('[data-theme-pick]'); if (t) set(t.dataset.themePick); if (e.target === m || e.target.closest('[data-close]')) m.hidden = true; });
}
document.addEventListener('click', e => { if (e.target.closest('#gear')) modal(); });
addEventListener('keydown', e => { if (e.key === 'Escape'){ const m = document.getElementById('setModal'); if (m) m.hidden = true; } });
})();
