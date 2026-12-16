export function PlanetOrb({
  color = '#a78bfa',
  className,
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg aria-hidden className={className} viewBox="0 0 96 96">
      <title>Planet</title>
      <ellipse
        cx="48"
        cy="54"
        fill="none"
        rx="44"
        ry="13"
        stroke={color}
        strokeOpacity="0.55"
        strokeWidth="2.5"
        transform="rotate(-14 48 48)"
      />
      <circle cx="48" cy="48" fill={color} r="26" />
      <ellipse
        cx="39"
        cy="39"
        fill="#ffffff"
        fillOpacity="0.35"
        rx="10"
        ry="6"
        transform="rotate(-24 39 39)"
      />
      <ellipse
        cx="57"
        cy="60"
        fill="#020617"
        fillOpacity="0.28"
        rx="8"
        ry="4.5"
        transform="rotate(-24 57 60)"
      />
      <circle cx="88" cy="48" fill="#34d399" r="3.5" />
    </svg>
  );
}
