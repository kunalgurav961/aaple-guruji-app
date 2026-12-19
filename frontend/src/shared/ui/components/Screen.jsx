import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";
import { markBack } from "../../depth.js";

/** Inner screen: app bar with back button, then the content. */
const Screen = ({ title, back = "/", action, below, children }) => {
  const navigate = useNavigate();
  const goBack = () => {
    markBack();
    navigate(back, { viewTransition: true });
  };
  return (
    <>
      <header className="sticky top-0 z-10 shadow-bar bg-page/80 pt-[env(safe-area-inset-top)] backdrop-blur-lg">
        <div className="flex min-h-16 items-center gap-1 px-2">
          <button type="button" onClick={goBack} aria-label="मागे" className="grid size-12 place-items-center rounded-full press active:bg-raised">
            <ArrowLeft size={24} />
          </button>
          <h1 className="min-w-0 flex-1 translate-y-1 truncate title py-1 text-xl leading-loose">{title}</h1>
          {action}
        </div>
        {below}
      </header>
      <main className="relative px-4 pt-4 pb-[calc(2rem+env(safe-area-inset-bottom))]">{children}</main>
    </>
  );
};

export default Screen;
