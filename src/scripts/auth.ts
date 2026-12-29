import { formDialog, lang, t, toast, type Field, type Values } from './dom';
import { store, type Profile } from './store';

export const profileFields = (p: Partial<Profile>): Field[] => [
  { name: 'name', label: t.yourName, required: true, value: p.name },
  { name: 'email', label: t.email, type: 'email', required: true, value: p.email },
  { name: 'type', label: t.sellerType, type: 'select', value: p.type ?? 'private', options: [['private', t.private], ['company', t.company]] },
  { name: 'country', label: t.country, type: 'country', required: true, value: p.country ?? (lang === 'cs' ? 'CZ' : '') },
  { name: 'city', label: t.city, required: true, value: p.city },
  { name: 'about', label: t.aboutYou, type: 'textarea', value: p.about },
];
export const profileFrom = (v: Values, old: Partial<Profile> = {}): Profile =>
  ({ ...old, name: v.name, email: v.email, type: v.type as Profile['type'], country: v.country, city: v.city, about: v.about || undefined });

/** Opens the sign-up form. Resolves with the member, or undefined when the visitor gives up. */
export function register(title = t.register): Promise<Profile | undefined> {
  return new Promise((resolve) => {
    void store.lastProfile().then((last) => {
      let done: Profile | undefined;
      formDialog({
        title, text: `${t.registerText} ${t.registerDemo}`, submit: t.registerBtn, fields: profileFields(last),
        extra: { label: t.haveAccount, run: () => resolve(signIn()) },
        onClose: () => resolve(done),
        onSubmit: async (v) => {
          await store.register(profileFrom(v));
          done = await store.profile();
          document.dispatchEvent(new Event('retro4u:account'));
          toast(`${t.welcome}, ${v.name}`);
        },
      });
    });
  });
}

export function signIn(): Promise<Profile | undefined> {
  return new Promise((resolve) => {
    let done: Profile | undefined;
    formDialog({
      title: t.signIn, text: t.registerDemo, submit: t.signIn, fields: [{ name: 'email', label: t.email, type: 'email', required: true }],
      extra: { label: t.noAccount, run: () => resolve(register()) },
      onClose: () => resolve(done),
      onSubmit: async (v) => {
        if (!(await store.signIn(v.email))) { toast(t.emailUnknown); return false; }
        done = await store.profile();
        document.dispatchEvent(new Event('retro4u:account'));
        toast(`${t.welcome}, ${done!.name}`);
      },
    });
  });
}

/** Offers, requests and messages are for members only. The server has to check the same once it exists. */
export const requireAccount = async () => (await store.profile()) ?? register(t.needAccount);
