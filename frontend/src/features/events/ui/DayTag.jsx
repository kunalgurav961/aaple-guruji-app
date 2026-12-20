const STYLE = { today: "brass text-on-gold", future: "bg-tint text-accent", past: "bg-raised text-ash" };

/** "आजचा कार्यक्रम", "2 दिवस बाकी" or "पूर्ण", from eventStatus(). */
const DayTag = ({ type, label }) => <span className={`tag ${STYLE[type]}`}>{label}</span>;

export default DayTag;
