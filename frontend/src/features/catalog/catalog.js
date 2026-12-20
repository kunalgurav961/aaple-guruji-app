import { useQuery } from "@tanstack/react-query";
import { api } from "../../config/api.js";
import { readJson, writeJson } from "../../shared/data/localStore.js";

// Lists the admin looks after. The last copy is kept on the phone, so they also open without internet.

function useSavedList(name) {
  const key = `ag:${name}`;
  return useQuery({
    queryKey: [name],
    queryFn: async () => {
      const list = (await api.get(`/${name}`)).data.data;
      writeJson(key, list);
      return list;
    },
    initialData: () => readJson(key, undefined),
    initialDataUpdatedAt: 0, // show the saved copy, but always ask for a newer one
  });
}

export const usePujas = () => useSavedList("pujas");
export const useMuhurts = () => useSavedList("muhurts");
/** `{ [aartiId]: file name }`, only for aartis that have a recording. */
export const useAartiAudio = () => useSavedList("aarti-audio");
