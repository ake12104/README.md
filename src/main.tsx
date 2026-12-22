// Bootstrap: Styles, Store laden, App rendern, Service Worker (nur Produktion + sicherer Kontext).
import './styles/app.css';
import { render } from 'preact';
import { App } from './app';
import { initStore } from './data/store';
import { toast } from './ui/dialogs';

render(<App />, document.getElementById('app')!);
void initStore();

if (import.meta.env.PROD && window.isSecureContext && 'serviceWorker' in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) toast('Neue Version installiert.', { actionLabel: 'Neu laden', onAction: () => window.location.reload(), duration: 15000 });
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined);
  });
}
