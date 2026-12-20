import { ChevronRight } from "lucide-react";
import { Link } from "react-router";
import AppIcon from "../icons/AppIcon.jsx";

/** A card that leads to another screen: picture, title, one line of text and an optional tag. */
const GuideRow = ({ to, icon, title, text, tag }) => (
  <Link viewTransition to={to} className="card press flex items-center gap-4 p-4">
    <span className="plinth shrink-0"><AppIcon name={icon} className="size-13" /></span>
    <span className="min-w-0 flex-1">
      <span className="block font-display text-xl leading-relaxed font-semibold">{title}</span>
      {text && <span className="block text-ash">{text}</span>}
      {tag && <span className="tag brass mt-1 text-on-gold">{tag}</span>}
    </span>
    <ChevronRight className="shrink-0 text-accent" aria-hidden="true" />
  </Link>
);

export default GuideRow;
