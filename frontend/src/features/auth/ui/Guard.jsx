import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router";
import { selectAuth } from "../state/authSlice.js";

/** Lets only some roles in; the admin sees everything. This is for the screen only: the server checks again. */
const Guard = ({ roles }) => {
  const { user, isReady } = useSelector(selectAuth);
  if (!isReady) return <p role="status" className="grid min-h-dvh place-items-center text-ash">उघडत आहे...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.role) return <Navigate to="/signup" replace />;
  if (roles && user.role !== "admin" && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
};

export default Guard;
