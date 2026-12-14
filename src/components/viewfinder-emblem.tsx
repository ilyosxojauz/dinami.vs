export function ViewfinderEmblem({brand}: {brand: string}) {
  return (
    <div className="hud-optics" data-depth-surface="emblem" aria-hidden="true">
      <div className="hud-optics-field">
        <div className="hud-optics-ring hud-optics-ring--outer" />
        <div className="hud-optics-ring hud-optics-ring--middle" />
        <div className="hud-optics-ring hud-optics-ring--inner" />
        <span className="hud-optics-axis hud-optics-axis--x" />
        <span className="hud-optics-axis hud-optics-axis--y" />
        <span className="hud-optics-mark hud-optics-mark--top">+</span>
        <span className="hud-optics-mark hud-optics-mark--right">+</span>
        <span className="hud-optics-mark hud-optics-mark--bottom">+</span>
        <span className="hud-optics-mark hud-optics-mark--left">+</span>
      </div>
      <span className="hud-optics-word">{brand}</span>
    </div>
  );
}
