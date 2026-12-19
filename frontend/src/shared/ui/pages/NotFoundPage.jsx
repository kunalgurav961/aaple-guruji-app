import { Link } from "react-router";
import Screen from "../components/Screen.jsx";

const NotFoundPage = () => (
  <Screen title="पान सापडले नाही">
    <p className="mb-5">ही लिंक चुकीची आहे किंवा नोंद काढली गेली आहे.</p>
    <Link viewTransition to="/" className="btn-primary">मुख्य पानावर जा</Link>
  </Screen>
);

export default NotFoundPage;
