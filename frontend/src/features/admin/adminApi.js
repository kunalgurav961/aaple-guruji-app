import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { api } from "../../config/api.js";
import { getErrorMessage } from "../../shared/utils/errors.js";

// Admin only; the server checks every one of these.
export const addPuja = (name) => api.post("/pujas", { name });
export const changePuja = ({ id, ...change }) => api.patch(`/pujas/${id}`, change);
export const saveMuhurt = ({ id, ...values }) => (id ? api.put(`/muhurts/${id}`, values) : api.post("/muhurts", values));
export const deleteMuhurt = (id) => api.delete(`/muhurts/${id}`);
export const deleteAudio = (id) => api.delete(`/aarti-audio/${id}`);
/** Sends the file as it is. A large file on a slow connection may take minutes, so there is no time limit. */
export const uploadAudio = ({ id, file }) =>
  api.put(`/aarti-audio/${id}`, file, { headers: { "Content-Type": "application/octet-stream" }, timeout: 0 });

const ERRORS = {
  403: "हा बदल फक्त admin करू शकतो", 404: "ही नोंद आता नाही", 409: "हे नाव आधीच यादीत आहे",
  413: "File फार मोठी आहे. 15 MB पेक्षा लहान हवी.", 415: "फक्त MP3 किंवा M4A file चालते",
};

/** Runs a change, says how it went and brings the list up to date. */
export function useChange(list, change, done) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: () => {
      toast.success(done);
      return queries.invalidateQueries({ queryKey: [list] });
    },
    onError: (error) => toast.error(getErrorMessage(error, ERRORS)),
  });
}

/** People's details stay in memory only. They are never saved on the phone. */
export const usePeople = (role) =>
  useQuery({ queryKey: ["people", role], queryFn: async () => (await api.get("/users", { params: { role } })).data.data });
