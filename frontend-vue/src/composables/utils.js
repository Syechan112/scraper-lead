// ==================== UTILITY FUNCTIONS ====================
const escapeHtml = (value) => {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

const escapeRegExp = (value) => {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const copyToClipboard = async (text) => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {}

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  return copied;
};

const showToast = (message, type = "info") => {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const colors = {
    success: "bg-emerald-600 border-emerald-700 text-white",
    error: "bg-red-600 border-red-700 text-white",
    warning: "bg-amber-600 border-amber-700 text-white",
    info: "bg-zinc-700 border-zinc-600 text-white",
  };

  const toast = document.createElement("div");
  toast.className = `${colors[type] || colors.info} border px-4 py-3 rounded-lg shadow-xl transform transition-all duration-300 translate-x-0 opacity-100 flex items-center gap-2`;
  toast.innerHTML = `<i class="fa-solid ${
    type === "success" ? "fa-check-circle"
    : type === "error" ? "fa-exclamation-circle"
    : type === "warning" ? "fa-triangle-exclamation"
    : "fa-info-circle"
  }"></i><span>${escapeHtml(message)}</span>`;

  container.appendChild(toast);

  requestAnimationFrame(() =>
    toast.classList.add("translate-x-full", "opacity-0"),
  );
  setTimeout(() => toast.remove(), 300);
};

export { escapeHtml, escapeRegExp, copyToClipboard, showToast };
