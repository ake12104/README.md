// Foto vom Nährwert-Etikett → KI liest die Werte → Lebensmittel-Editor zum Prüfen (CLAUDE.md §8).
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { Food } from '../../types';
import { draftFromLabel, type FoodDraft } from '../../core/foods';
import { aiModel, withAi } from '../ai';
import { toast } from '../dialogs';
import { navigate, useStore } from '../hooks';
import { FoodEditor } from './FoodEditor';

export function LabelScan({ onSaved, class: cls, children, label = 'Nährwert-Etikett fotografieren' }: {
  onSaved?: (food: Food) => void;
  class?: string;
  children: ComponentChildren;
  label?: string;
}) {
  const hasKey = useStore((s) => s.hasApiKey);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ draft: FoodDraft; note: string } | null>(null);

  const onFile = async (file: File) => {
    setBusy(true);
    const res = await withAi(async (ai) => ai.parseNutritionLabel(await ai.prepareImage(file), { model: aiModel() }));
    setBusy(false);
    if (!res) return;
    const hints = [
      res.confidence === 'low' ? 'Das Foto war schwer lesbar – Werte bitte genau prüfen.' : 'Bitte kurz mit dem Etikett vergleichen.',
      res.notes ?? '',
    ].filter(Boolean);
    setResult({ draft: draftFromLabel(res), note: hints.join(' ') });
  };

  return (
    <>
      <label
        class={cls}
        aria-label={label}
        title={label}
        aria-busy={busy}
        onClick={(e) => {
          if (busy) e.preventDefault();
          else if (!hasKey) {
            e.preventDefault();
            toast('Etiketten-Fotos liest die KI – dafür wird ein eigener Anthropic-API-Key benötigt.', {
              actionLabel: 'Einrichten',
              onAction: () => navigate('profil', { s: 'ki' }),
              duration: 7000,
            });
          }
        }}
      >
        {busy ? <span class="spinner" aria-hidden="true" /> : children}
        <input
          type="file"
          accept="image/*"
          class="sr-only"
          onChange={(e) => {
            const f = e.currentTarget.files?.[0];
            e.currentTarget.value = '';
            if (f) void onFile(f);
          }}
        />
      </label>
      <FoodEditor
        open={!!result}
        onClose={() => setResult(null)}
        initial={result?.draft}
        source="label"
        title="Vom Etikett erkannt"
        note={result?.note}
        onSaved={(food) => {
          setResult(null);
          onSaved?.(food);
        }}
      />
    </>
  );
}
