import { Bell, BellOff, Clock, IndianRupee, Pencil, Trash2, User, Users } from "lucide-react";
import { Link } from "react-router";
import {
  formatDate, formatDateTime, formatDayNumber, formatRupees, formatTime, formatWeekday,
} from "../../../shared/utils/dates.js";
import { eventStatus, reminderTime } from "../events.js";
import { updateReminder } from "../eventActions.js";
import { useReminderStatus } from "../reminderStatus.js";
import DayTag from "./DayTag.jsx";

const STATUS_STYLE = {
  today: "brass text-on-gold",
  future: "bg-tint text-accent",
  past: "bg-raised text-ash",
};

const Row = ({ Icon, label, children }) => (
  <div className="flex items-start gap-2.5">
    <dt className="pt-0.5 text-ash"><Icon size={18} strokeWidth={1.8} aria-hidden="true" /><span className="sr-only">{label}</span></dt>
    <dd className="min-w-0 break-words">{children}</dd>
  </div>
);

const EventCard = ({ event, onDelete }) => {
  const status = eventStatus(event);
  const remindAt = reminderTime(event);
  const isSet = useReminderStatus(event.id) === remindAt?.getTime();
  const isLong = event.endDate && event.endDate !== event.startDate;

  return (
    <article className={`card emerge flex overflow-hidden ${status.type === "today" ? "border-gold!" : ""}`}>
      <p className={`leaf-edge flex w-18 shrink-0 flex-col items-center pt-4 ${STATUS_STYLE[status.type]}`}>
        <span className="sr-only">{formatDate(event.startDate)}</span>
        <span aria-hidden="true" className="font-display text-4xl leading-none font-semibold tabular-nums">{formatDayNumber(event.startDate)}</span>
        <span aria-hidden="true" className="mt-1 text-sm font-semibold">{formatWeekday(event.startDate)}</span>
      </p>
      <div className="min-w-0 flex-1 py-3 pr-2 pl-4">
        <div className="flex items-start">
          <div className="min-w-0 flex-1 pt-1">
            <h3 className="break-words font-display text-xl leading-normal font-semibold">{event.title}</h3>
          </div>
          <Link viewTransition to={`/register/${event.id}`} aria-label={`${event.title} बदला`} className="grid size-11 shrink-0 place-items-center rounded-full text-accent active:bg-raised"><Pencil size={19} /></Link>
          <button type="button" onClick={onDelete} aria-label={`${event.title} काढा`} className="grid size-11 shrink-0 place-items-center rounded-full text-alert active:bg-raised"><Trash2 size={19} /></button>
        </div>
        <dl className="mt-1.5 space-y-1 pr-2">
          <Row Icon={User} label="यजमान">{event.yajman}</Row>
          <Row Icon={Clock} label="वेळ">{formatTime(event.time)}{isLong && `, ${formatDate(event.endDate)} पर्यंत`}</Row>
          <Row Icon={IndianRupee} label="दक्षिणा">
            <b className="tabular-nums">{formatRupees(event.dakshina)}</b>
          </Row>
          {event.helpersPaid > 0 && <Row Icon={Users} label="सोबतच्या गुरुजींना">सोबतच्यांना दिले <b className="tabular-nums">{formatRupees(event.helpersPaid)}</b></Row>}
          {remindAt > new Date() && (
            <Row Icon={isSet ? Bell : BellOff} label="रिमाइंडर">
              {isSet ? formatDateTime(remindAt) : (
                <>
                  {formatDateTime(remindAt)}
                  <span className="block text-sm text-alert">फक्त ॲप उघडे असताना वाजेल</span>
                  <button type="button" onClick={() => updateReminder(event.id, event)} className="min-h-11 font-semibold text-accent underline underline-offset-4">नोटिफिकेशन चालू करा</button>
                </>
              )}
            </Row>
          )}
        </dl>
        <p className="mt-2.5 flex flex-wrap gap-2 pr-2">
          <DayTag {...status} />
          {event.pending && <span className="tag bg-alert text-on-alert">थकित</span>}
        </p>
        {event.notes && <p className="mt-2 mr-2 whitespace-pre-wrap break-words border-t border-line pt-2 text-ash">{event.notes}</p>}
      </div>
    </article>
  );
};

export default EventCard;
