
// Stub for the optional tweaks/dev panel — kept as a no-op so the page boots
// cleanly. The original TweaksPanel was a design-time customization overlay
// and isn't needed for the working app.

function useTweaks(defaults) {
  const [tweaks, setTweaks] = React.useState(defaults || {});
  const setTweak = (k, v) => setTweaks(t => ({ ...t, [k]: v }));
  return { tweaks, setTweak };
}

function TweaksPanel() { return null; }
function TweakSection() { return null; }
function TweakColor() { return null; }
function TweakToggle() { return null; }
function TweakRadio() { return null; }

Object.assign(window, {
  useTweaks, TweaksPanel, TweakSection, TweakColor, TweakToggle, TweakRadio
});
