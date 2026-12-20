import { MapPin, MessageCircle, Phone } from "lucide-react";
import Logo from "../../shared/ui/components/Logo.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";
import { whatsappUrl } from "../whatsapp/whatsapp.js";

const NUMBERS = ["9112212165", "8888333430"];
const ADDRESS = "शॉप नं. 2, अरोमा स्कूल, लक्ष्मी स्वीट्स समोर, उत्तम नगर, पुणे 411023";

const ContactPage = () => (
  <Screen title="संपर्क">
    <div className="space-y-5">
      <Logo />
      {NUMBERS.map((number) => (
        <section key={number} className="card p-4">
          <h2 className="text-center text-2xl font-bold tracking-wide">{number.slice(0, 5)} {number.slice(5)}</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <a href={`tel:+91${number}`} aria-label={`${number} वर call करा`} className="btn-primary"><Phone size={19} aria-hidden="true" /> Call</a>
            <a href={whatsappUrl("नमस्कार गुरुजी,", `91${number}`)} target="_blank" rel="noopener noreferrer" aria-label={`${number} वर WhatsApp करा`} className="btn-whatsapp px-3!"><MessageCircle size={19} aria-hidden="true" /> WhatsApp</a>
          </div>
        </section>
      ))}
      <section className="card p-4">
        <h2 className="title text-xl">पत्ता</h2>
        <p className="mb-4">{ADDRESS}</p>
        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`} target="_blank" rel="noopener noreferrer" className="btn-plain w-full"><MapPin size={19} aria-hidden="true" /> नकाशावर पहा</a>
      </section>
    </div>
  </Screen>
);

export default ContactPage;
