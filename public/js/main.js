document.querySelectorAll('form:not(#ai-form)').forEach(form=>{form.addEventListener('submit',()=>{const b=form.querySelector('button[type="submit"],button:not([type])');if(b&& !form.hasAttribute('onsubmit')){b.dataset.old=b.textContent;b.textContent='Đang xử lý...';}})});

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const christmasSnowIcons = ["❄", "❅", "❆", "•"];

  const createClickSnow = (x, y) => {
    const burst = document.createElement("div");
    burst.className = "click-snow-burst";
    burst.style.left = `${x}px`;
    burst.style.top = `${y}px`;

    for (let index = 0; index < 12; index++) {
      const flake = document.createElement("span");
      flake.textContent = christmasSnowIcons[index % christmasSnowIcons.length];
      const angle = (Math.PI * 2 * index) / 12 + (Math.random() * 0.18);
      const distance = 18 + Math.random() * 28;
      flake.style.setProperty("--snow-x", `${Math.cos(angle) * distance}px`);
      flake.style.setProperty("--snow-y", `${Math.sin(angle) * distance + 20}px`);
      flake.style.setProperty("--snow-delay", `${Math.random() * 80}ms`);
      flake.style.setProperty("--snow-size", `${8 + Math.random() * 7}px`);
      burst.append(flake);
    }

    document.body.append(burst);
    window.setTimeout(() => burst.remove(), 950);
  };

  document.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const clickable = event.target.closest("a, button, input[type='submit'], summary, [role='tab']");
    if (!clickable) return;
    createClickSnow(event.clientX, event.clientY);
  });
}

const navMenu = document.querySelector(".nav-menu");
if (navMenu) {
  const navMenuToggle = navMenu.querySelector("summary");
  document.addEventListener("click", event => {
    if (navMenu.open && !navMenu.contains(event.target)) navMenu.open = false;
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navMenu.open) {
      navMenu.open = false;
      navMenuToggle.focus();
    }
  });
}

document.querySelectorAll("[data-image-preview-input]").forEach(input => {
  const form = input.closest("form");
  const preview = form?.querySelector("[data-image-preview]");
  const status = form?.querySelector("[data-image-preview-status]");
  if (!preview || !status) return;

  const updatePreview = () => {
    const imageUrl = input.value.trim();
    preview.dataset.requestUrl = imageUrl;
    preview.hidden = !imageUrl;
    if (!imageUrl) {
      status.textContent = "Dán link để xem trước ảnh.";
      return;
    }

    status.textContent = "Đang tải ảnh xem trước...";
    preview.src = imageUrl;
  };

  preview.addEventListener("load", () => {
    if (preview.dataset.requestUrl === input.value.trim() && preview.dataset.requestUrl) {
      status.textContent = "Ảnh tải được.";
    }
  });
  preview.addEventListener("error", () => {
    if (!preview.dataset.requestUrl || preview.dataset.requestUrl !== input.value.trim()) return;
    preview.dataset.requestUrl = "";
    preview.src = "/images/gamehub-placeholder.svg";
    status.textContent = "Không tải được ảnh. Hãy dùng link ảnh trực tiếp, công khai và cho phép nhúng.";
  });

  input.addEventListener("input", updatePreview);
  if (input.value.trim()) updatePreview();
});

document.querySelectorAll("[data-password-toggle]").forEach(toggle => {
  const passwordInput = document.getElementById(toggle.getAttribute("aria-controls"));
  if (!passwordInput) {
    console.error("Password toggle input not found.");
    return;
  }

  toggle.addEventListener("click", () => {
    const showPassword = passwordInput.type === "password";
    passwordInput.type = showPassword ? "text" : "password";
    toggle.setAttribute("aria-pressed", String(showPassword));
    toggle.setAttribute("aria-label", showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu");
    toggle.querySelector('[data-password-icon="show"]').hidden = showPassword;
    toggle.querySelector('[data-password-icon="hide"]').hidden = !showPassword;
  });
});

const catalogSearchInput = document.querySelector("#catalog-search-input");
const searchSuggestions = document.querySelector("#product-search-results");
const catalogSearchWrap = document.querySelector(".catalog-search-wrap");
if (catalogSearchInput && searchSuggestions && catalogSearchWrap) {
  const productCards = Array.from(document.querySelectorAll(".product-card"));
  const normalizeSearchText = value => String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  const closeSuggestions = () => {
    searchSuggestions.hidden = true;
    catalogSearchInput.setAttribute("aria-expanded", "false");
  };

  const updateSuggestions = () => {
    const query = normalizeSearchText(catalogSearchInput.value);
    searchSuggestions.replaceChildren();
    if (!query) {
      closeSuggestions();
      return;
    }

    const matches = productCards.filter(card =>
      normalizeSearchText(card.dataset.productSearch).includes(query)
    ).slice(0, 6);

    if (!matches.length) {
      const empty = document.createElement("p");
      empty.className = "search-suggestions-empty";
      empty.textContent = "Không tìm thấy sản phẩm phù hợp.";
      searchSuggestions.append(empty);
    } else {
      matches.forEach(card => {
        const result = document.createElement("a");
        const name = card.querySelector("h3")?.textContent.trim() || "Sản phẩm";
        const game = card.querySelector(".product-img span")?.textContent.trim() || "";
        const price = card.querySelector(".product-price strong")?.textContent.trim() || "";
        result.className = "search-suggestion";
        result.href = `#${card.id}`;
        result.setAttribute("role", "option");
        result.dataset.productId = card.id;

        const title = document.createElement("strong");
        title.textContent = name;
        const details = document.createElement("small");
        details.textContent = [game, price].filter(Boolean).join(" · ");
        result.append(title, details);
        searchSuggestions.append(result);
      });
    }

    searchSuggestions.hidden = false;
    catalogSearchInput.setAttribute("aria-expanded", "true");
  };

  catalogSearchInput.addEventListener("input", updateSuggestions);
  catalogSearchInput.addEventListener("focus", updateSuggestions);
  catalogSearchInput.addEventListener("keydown", event => {
    if (event.key === "Escape") closeSuggestions();
  });
  searchSuggestions.addEventListener("click", event => {
    const result = event.target.closest("a[data-product-id]");
    if (!result) return;
    const card = document.getElementById(result.dataset.productId);
    if (!card) return;

    event.preventDefault();
    history.pushState(null, "", result.hash);
    card.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
    card.classList.add("product-card-highlight");
    setTimeout(() => card.classList.remove("product-card-highlight"), 1800);
    closeSuggestions();
  });
  document.addEventListener("click", event => {
    if (!catalogSearchWrap.contains(event.target)) closeSuggestions();
  });
}

const themeToggle = document.querySelector("#theme-toggle");
if (themeToggle) {
  const themeKey = "gamehub-theme";
  let themeTransitionTimeout;
  const updateThemeButton = () => {
    const isDark = document.documentElement.dataset.theme === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute("aria-label", isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối");
    themeToggle.title = isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối";
    themeToggle.querySelector(".theme-icon").textContent = isDark ? "🌙" : "☀️";
    themeToggle.querySelector(".theme-label").textContent = isDark ? "Tối" : "Sáng";
  };

  updateThemeButton();
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.classList.add("theme-transitioning");
    document.documentElement.dataset.theme = nextTheme;
    updateThemeButton();
    window.clearTimeout(themeTransitionTimeout);
    themeTransitionTimeout = window.setTimeout(() => {
      document.documentElement.classList.remove("theme-transitioning");
    }, 350);
    try {
      localStorage.setItem(themeKey, nextTheme);
    } catch (error) {
      console.warn("Không thể lưu tùy chọn giao diện.", error);
    }
  });
}

const topupAmount = document.querySelector("#topup-amount");
if (topupAmount) {
  document.querySelectorAll("[data-amount]").forEach(button => {
    button.addEventListener("click", () => {
      topupAmount.value = button.dataset.amount;
      topupAmount.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });
}

const aiWidget = document.querySelector(".ai-chat-widget");
if (aiWidget) {
  const launcher = aiWidget.querySelector("#ai-launcher");
  const panel = aiWidget.querySelector("#ai-panel");
  const closeButton = aiWidget.querySelector("#ai-close");
  const form = aiWidget.querySelector("#ai-form");
  const input = aiWidget.querySelector("#ai-input");
  const sendButton = aiWidget.querySelector("#ai-send");
  const messageList = aiWidget.querySelector("#ai-messages");
  const conversation = [];
  const sendLabel = sendButton.textContent;
  panel.hidden = true;
  launcher.setAttribute("aria-expanded", "false");

  const addMessage = (role, text, state = "") => {
    const message = document.createElement("div");
    message.className = `ai-message ai-message-${role}${state ? ` ai-message-${state}` : ""}`;
    message.textContent = text;
    messageList.append(message);
    messageList.scrollTop = messageList.scrollHeight;
    return message;
  };

  const setOpen = isOpen => {
    panel.hidden = !isOpen;
    launcher.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) input.focus();
  };

  launcher.addEventListener("click", () => setOpen(panel.hidden));
  closeButton.addEventListener("click", () => {
    setOpen(false);
    launcher.focus();
  });

  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
    if (event.key === "Escape") setOpen(false);
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const content = input.value.trim();
    if (!content || sendButton.disabled) return;

    conversation.push({ role: "user", content });
    if (conversation.length > 8) conversation.shift();
    addMessage("user", content);
    input.value = "";
    sendButton.disabled = true;
    sendButton.textContent = "Đang gửi...";
    form.setAttribute("aria-busy", "true");
    const typingMessage = addMessage("assistant", "Đang suy nghĩ...", "typing");

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversation })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Không thể nhận phản hồi từ AI.");
      if (typeof result.reply !== "string" || !result.reply.trim()) {
        throw new Error("AI trả về nội dung không hợp lệ.");
      }

      typingMessage.remove();
      addMessage("assistant", result.reply);
      conversation.push({ role: "assistant", content: result.reply });
      if (conversation.length > 8) conversation.shift();
    } catch (error) {
      typingMessage.remove();
      console.error("AI chat request failed.", error);
      addMessage("error", error.message || "Không thể kết nối với AI. Vui lòng thử lại.");
    } finally {
      sendButton.disabled = false;
      sendButton.textContent = sendLabel;
      form.removeAttribute("aria-busy");
      input.focus();
    }
  });
}