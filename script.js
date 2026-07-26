(() => {
  const menuBtn = document.querySelector("[data-menu-btn]");
  const mobileNav = document.querySelector("[data-mobile-nav]");

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /**
   * Optional lead delivery:
   * 1) Set window.HERNIA_FORM_EMAIL = "clinic@email.com" for FormSubmit
   * 2) Or set window.HERNIA_WA_NUMBER = "9725XXXXXXXX" for WhatsApp
   * If neither is set, the form shows a success state and keeps phone CTAs.
   */
  const form = document.querySelector("[data-consult-form]");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const consent = form.querySelector('input[name="consent"]');
    if (consent && !consent.checked) {
      consent.focus();
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const success = form.querySelector("[data-form-success]");
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const email = String(data.get("email") || "").trim();
    const topic = String(data.get("topic") || "").trim();
    const message = String(data.get("message") || "").trim();
    const isEn = document.documentElement.lang === "en";

    const summary = [
      isEn ? "Consultation request — Hernia Excellence" : "בקשה לקביעת ייעוץ — Hernia Excellence",
      `${isEn ? "Name" : "שם"}: ${name}`,
      `${isEn ? "Phone" : "טלפון"}: ${phone}`,
      email ? `${isEn ? "Email" : "אימייל"}: ${email}` : "",
      topic ? `${isEn ? "Topic" : "נושא"}: ${topic}` : "",
      message ? `${isEn ? "Message" : "הודעה"}: ${message}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = isEn ? "Sending..." : "שולח...";
    }

    const formEmail = window.HERNIA_FORM_EMAIL;
    const waNumber = window.HERNIA_WA_NUMBER;

    try {
      if (formEmail) {
        const payload = new FormData();
        payload.append("name", name);
        payload.append("phone", phone);
        payload.append("email", email);
        payload.append("topic", topic);
        payload.append("message", message);
        payload.append("_subject", isEn ? "New consultation request" : "פנייה חדשה לקביעת ייעוץ");
        payload.append("_captcha", "false");
        await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(formEmail)}`, {
          method: "POST",
          body: payload,
          headers: { Accept: "application/json" },
        });
      } else if (waNumber) {
        window.open(
          `https://wa.me/${waNumber}?text=${encodeURIComponent(summary)}`,
          "_blank",
          "noopener"
        );
      }
    } catch (err) {
      console.warn("Form delivery fallback", err);
    }

    if (success) {
      success.classList.add("is-visible");
      success.focus?.();
    }
    form.reset();

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = isEn ? "Request consultation" : "לקביעת ייעוץ";
    }
  });
})();
