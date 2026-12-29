import { formDialog, missingProfile, profileFrom, t, toast } from './dom';
import { store } from './store';

document.addEventListener('click', async (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-contact]');
  if (!b) return;
  const { contact, kind, name, country, product } = b.dataset;
  const profile = await store.profile();
  formDialog({
    title: `${t.messageTo}: ${name}`,
    text: t.demoMessage,
    submit: t.send,
    fields: [...missingProfile(profile, false), { name: 'body', label: t.message, type: 'textarea', required: true }],
    onSubmit: async (v) => {
      await profileFrom(v, profile);
      await store.send({ id: `${contact}:${product ?? ''}`, kind: kind as 'seller' | 'buyer', name: name!, country: country!, productId: product }, v.body);
      toast(t.sent);
    },
  });
});
