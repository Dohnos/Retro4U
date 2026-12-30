import { register, signIn } from './auth';
import { $, t } from './dom';
import { store } from './store';

async function render() {
  const me = await store.profile();
  $('#save-guest').hidden = !!me;
  $('#save-note').hidden = !me;
  $('#save-note').textContent = store.online ? t.savedAccount : t.savedLocal;
}
$('#guest-register').addEventListener('click', () => register());
$('#guest-sign-in').addEventListener('click', () => signIn());
document.addEventListener('retro4u:account', render);
render();
