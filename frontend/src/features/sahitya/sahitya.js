import { newId, readJson, writeJson } from "../../shared/data/localStore.js";

const DRAFT_KEY = "ag:sahitya-draft";

const DEFAULT_ITEMS = [
  "श्रीफळ (नारळ)", "सुपारी", "खारीक", "सुके खोबरे", "बदाम", "हळकुंड", "हळद", "कुंकू", "गुलाल", "बुक्का",
  "अक्षता (तांदूळ)", "गहू", "विड्याची पाने", "आंब्याचे डहाळे", "तुळस", "दुर्वा", "बेल", "फुले", "हार", "फळे (5 प्रकार)",
  "केळी", "दूध", "दही", "तूप", "मध", "साखर", "गूळ", "पंचखाद्य", "जानवे", "कापसाची वस्त्रे", "चंदन / गंध", "अष्टगंध",
  "अत्तर", "उदबत्ती", "धूप", "कापूर", "वाती", "तेल", "काडेपेटी", "सुटी नाणी", "कलश", "चौरंग / पाट", "खण / ब्लाउज पीस", "रांगोळी",
];

export const MAX_ITEMS = 150;
export const newItem = (name, checked = false) => ({ id: newId(), name, qty: "", checked });
export const emptyList = () => ({ puja: "", guruji: "", mobile: "", items: DEFAULT_ITEMS.map((n) => newItem(n)) });

export const loadDraft = () => readJson(DRAFT_KEY, null) ?? emptyList();
export const saveDraft = (list) => writeJson(DRAFT_KEY, list);

export const chosenItems = (list) => list.items.filter((i) => i.checked && i.name.trim());
