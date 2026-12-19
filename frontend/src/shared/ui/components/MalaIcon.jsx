/** Ring of beads, drawn to sit beside the Lucide icons. */
const MalaIcon = ({ size = 24, ...props }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...props}>
    {Array.from({ length: 12 }, (_, i) => (
      <circle key={i} cx="12" cy="3.2" r={i === 6 ? 2.2 : 1.6} transform={`rotate(${i * 30} 12 12)`} fill="currentColor" />
    ))}
  </svg>
);

export default MalaIcon;
