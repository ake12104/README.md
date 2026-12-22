// App-Shell: Laden, Onboarding-Weiche, Hash-Routing, Tab-Leiste, globale Hinweise.
import { useEffect } from 'preact/hooks';
import type { JSX } from 'preact';
import { DialogHost, ToastHost } from './ui/dialogs';
import { useRoute, useStore, type Route } from './ui/hooks';
import { Icon } from './ui/components/Icons';
import { Coach } from './ui/views/Coach';
import { Foods } from './ui/views/Foods';
import { Onboarding } from './ui/views/Onboarding';
import { Profile } from './ui/views/Profile';
import { Today } from './ui/views/Today';
import { Weight } from './ui/views/Weight';

const TABS: { route: Route; label: string; icon: (p: { size?: number }) => JSX.Element; title: string }[] = [
  { route: 'heute', label: 'Heute', icon: Icon.today, title: 'Heute' },
  { route: 'essen', label: 'Essen', icon: Icon.food, title: 'Meine Lebensmittel' },
  { route: 'gewicht', label: 'Gewicht', icon: Icon.scale, title: 'Gewicht' },
  { route: 'coach', label: 'Coach', icon: Icon.coach, title: 'Coach' },
  { route: 'profil', label: 'Profil', icon: Icon.user, title: 'Profil & Ziele' },
];

export function App() {
  const ready = useStore((s) => s.ready);
  const onboarded = useStore((s) => !!(s.data.settings?.onboardingDone && s.data.profile && s.data.goals && s.data.plan));
  const saveError = useStore((s) => s.saveError);
  const { route, params } = useRoute();

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const tab = TABS.find((t) => t.route === route);
    document.title = onboarded && tab ? `${tab.title} · MakroPilot` : 'MakroPilot';
  }, [route, onboarded]);

  if (!ready) {
    return (
      <div class="splash" role="status">
        Lädt …
      </div>
    );
  }

  return (
    <div class="app">
      {saveError && (
        <div class="save-error" role="alert">
          <Icon.alert /> {saveError}
        </div>
      )}
      {onboarded ? (
        <>
          {route === 'heute' && <Today params={params} />}
          {route === 'essen' && <Foods params={params} />}
          {route === 'gewicht' && <Weight />}
          {route === 'coach' && <Coach />}
          {route === 'profil' && <Profile params={params} />}
          <TabBar route={route} />
        </>
      ) : (
        <Onboarding />
      )}
      <ToastHost />
      <DialogHost />
    </div>
  );
}

function TabBar({ route }: { route: Route }) {
  return (
    <div class="tabbar">
      <nav aria-label="Hauptnavigation">
        {TABS.map((t) => (
          <a key={t.route} class="tab" href={`#/${t.route}`} aria-current={route === t.route ? 'page' : undefined}>
            <t.icon />
            {t.label}
          </a>
        ))}
      </nav>
    </div>
  );
}
