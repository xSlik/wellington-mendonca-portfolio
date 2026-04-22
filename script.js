const body = document.body;
const menuToggle = document.getElementById("menu-toggle");
const primaryMenu = document.getElementById("primary-menu");
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const toast = document.getElementById("toast");
const currentYear = document.getElementById("current-year");

const fieldIds = ["name", "email", "message"];

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

// Menu responsivo para telas menores.
if (menuToggle && primaryMenu) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    primaryMenu.classList.toggle("is-open");
  });

  primaryMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      primaryMenu.classList.remove("is-open");
    });
  });
}

// Salva a escolha do tema para que o visitante mantenha a preferência ao voltar.
const savedTheme = localStorage.getItem("portfolio-theme");
const prefersDarkTheme = window.matchMedia("(prefers-color-scheme: dark)").matches;
const initialTheme = savedTheme || (prefersDarkTheme ? "dark" : "light");

applyTheme(initialTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = body.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    localStorage.setItem("portfolio-theme", nextTheme);
  });
}

function applyTheme(theme) {
  body.dataset.theme = theme;
  themeIcon.textContent = theme === "dark" ? "D" : "L";
}

// Destaca o item do menu correspondente à seção visível.
const navLinks = Array.from(document.querySelectorAll(".nav-list a"));
const observedSections = Array.from(document.querySelectorAll("main section[id]"));

if ("IntersectionObserver" in window && navLinks.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        navLinks.forEach((link) => {
          const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("is-active", isCurrent);
        });
      });
    },
    {
      rootMargin: "-35% 0px -50% 0px",
      threshold: 0.15,
    }
  );

  observedSections.forEach((section) => observer.observe(section));
}

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const values = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      message: String(formData.get("message") || "").trim(),
    };

    const errors = validateForm(values);
    updateErrors(errors);

    if (Object.keys(errors).length > 0) {
      showFormStatus("Corrija os campos destacados antes de enviar.", "error");
      showToast("O formulário ainda tem campos inválidos.");
      return;
    }

    contactForm.reset();
    updateErrors({});
    showFormStatus("Mensagem enviada com sucesso!", "success");
    showToast("Mensagem enviada com sucesso!");
  });

  fieldIds.forEach((fieldId) => {
    const field = document.getElementById(fieldId);

    field?.addEventListener("input", () => {
      const fieldValue = field.value.trim();
      const fieldErrors = validateForm({ [fieldId]: fieldValue });
      updateErrors(fieldErrors, fieldId);

      if (formStatus.textContent) {
        formStatus.textContent = "";
        formStatus.classList.remove("is-success", "is-error");
      }
    });
  });
}

function validateForm(values) {
  const errors = {};
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if ("name" in values) {
    if (!values.name) {
      errors.name = "Informe seu nome.";
    } else if (values.name.length < 3) {
      errors.name = "Digite pelo menos 3 caracteres.";
    }
  }

  if ("email" in values) {
    if (!values.email) {
      errors.email = "Informe seu e-mail.";
    } else if (!emailPattern.test(values.email)) {
      errors.email = "Digite um e-mail válido.";
    }
  }

  if ("message" in values) {
    if (!values.message) {
      errors.message = "Escreva sua mensagem.";
    } else if (values.message.length < 10) {
      errors.message = "A mensagem precisa ter ao menos 10 caracteres.";
    }
  }

  return errors;
}

function updateErrors(errors, singleFieldId = null) {
  const targetFields = singleFieldId ? [singleFieldId] : fieldIds;

  targetFields.forEach((fieldId) => {
    const input = document.getElementById(fieldId);
    const errorElement = document.getElementById(`${fieldId}-error`);
    const message = errors[fieldId] || "";

    if (input) {
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }

    if (errorElement) {
      errorElement.textContent = message;
    }
  });
}

function showFormStatus(message, status) {
  formStatus.textContent = message;
  formStatus.classList.remove("is-success", "is-error");
  formStatus.classList.add(status === "success" ? "is-success" : "is-error");
}

let toastTimeoutId = null;

function showToast(message) {
  if (!toast) {
    return;
  }

  toast.textContent = message;
  toast.classList.add("is-visible");

  window.clearTimeout(toastTimeoutId);
  toastTimeoutId = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2600);
}
