import logo from "../../../assets/logo.webp";

/** The red letters can't be read on dark blue, so the logo always stands on a light plate. */
const Logo = () => (
  <div className="mx-auto w-full max-w-72 rounded-3xl border border-edge bg-[linear-gradient(170deg,#fffdf7,#fff1d2)] p-4 shadow-[0_5px_0_#c98a22,0_22px_30px_-14px_var(--shade)]">
    <img src={logo} alt="आपले गुरुजी. धार्मिक कार्य जेथे, आपले गुरुजी तेथे" width="640" height="332" className="h-auto w-full" />
  </div>
);

export default Logo;
