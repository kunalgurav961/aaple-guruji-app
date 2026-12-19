import { api } from "../../config/api.js";
import { logger } from "../../shared/utils/logger.js";
import { showIconSet, showSavedIconSet } from "../../shared/ui/icons/iconSet.js";

const refresh = () => api.get("/settings")
  .then((res) => showIconSet(res.data.data.iconSet))
  .catch((e) => logger.warn("icon set", e)); // offline: keep the last one

/** Shows the last known set, then follows the admin's choice, also when an open app comes back to the front. */
export async function startIcons() {
  await showSavedIconSet().catch((e) => logger.warn("icon set", e));
  await refresh();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
}

/** Admin only; the server checks. */
export async function saveIconSetApi(iconSet) {
  await api.put("/settings", { iconSet });
  await showIconSet(iconSet);
}
