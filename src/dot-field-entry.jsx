import {
  mountDashboardBento,
  mountStateBento,
  unmountDashboardBento
} from './dashboard-bento.jsx';

window.MagicBentoDashboard = {
  mount: mountDashboardBento,
  mountState: mountStateBento,
  unmount: unmountDashboardBento
};

window.dispatchEvent(new CustomEvent('magic-bento-ready'));
