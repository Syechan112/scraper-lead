import { escapeRegExp } from "./utils.js";

const generateMessage = (leadData, template, headers) => {
  if (!template) return "";
  let msg = template;
  headers.forEach(header => {
    const regex = new RegExp(`\\[${escapeRegExp(header)}\\]`, "gi");
    const val = leadData[header] != null ? String(leadData[header]).trim() : "";
    msg = msg.replace(regex, val);
  });
  msg = msg.replace(/\[([^\]]+)\]/g, (_match, p1) => {
    if (p1.includes("|")) {
      return p1.split("|")[1] || "";
    }
    return "";
  });
  return msg.trim();
};

export { generateMessage };
