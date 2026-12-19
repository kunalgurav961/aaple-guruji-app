import { useIconSet } from "./iconSet.js";

/** One picture. Single-colour sets are drawn as a stencil, so they take the theme's gold. */
export const IconPicture = ({ src, mono, className = "size-12" }) => mono
  ? <span aria-hidden="true" className={`block bg-accent ${className}`} style={{ mask: `url("${src}") center / contain no-repeat` }} />
  : <img src={src} alt="" width="48" height="48" className={`object-contain ${className}`} />;

/** An icon from the set the admin has chosen. Decorative: the words beside it carry the meaning. */
const AppIcon = ({ name, className }) => {
  const { icons, mono } = useIconSet();
  return <IconPicture src={icons[name]} mono={mono} className={className} />;
};

export default AppIcon;
