const contactsBody = document.querySelector("#contact-list");
const contactModal = new bootstrap.Modal(document.querySelector("#contact-modal"));
const templates = {
  news: {
    subject: "Новини проєкту",
    body: "Вітаємо!\n\nДілимося останніми новинами нашого навчального проєкту.\n\nЗ повагою,\nКоманда проєкту",
  },
  event: {
    subject: "Запрошення на подію",
    body: "Вітаємо!\n\nЗапрошуємо вас долучитися до нашої навчальної події.\n\nЗ повагою,\nКоманда проєкту",
  },
  thanks: {
    subject: "Дякуємо за участь",
    body: "Вітаємо!\n\nДякуємо за вашу участь і підтримку навчального проєкту.\n\nЗ повагою,\nКоманда проєкту",
  },
};

function showNotice(message, type = "success") {
  const notice = document.querySelector("#notice");
  notice.textContent = message;
  notice.className = `alert alert-${type}`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || `Помилка запиту (${response.status}).`);
  }
  return response.status === 204 ? null : response.json();
}

function contactName(contact) {
  return [contact.lastName, contact.firstName, contact.middleName].filter(Boolean).join(" ");
}

async function loadContacts() {
  const contacts = await request("/api/contacts");
  contactsBody.replaceChildren();

  if (contacts.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "text-center text-secondary py-4";
    cell.textContent = "Контактів поки немає. Додайте першу адресу.";
    row.append(cell);
    contactsBody.append(row);
    return;
  }

  contacts.forEach((contact) => {
    const row = document.createElement("tr");
    row.dataset.id = contact._id;

    const selectCell = document.createElement("td");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "form-check-input contact-select";
    checkbox.setAttribute("aria-label", `Вибрати ${contactName(contact)}`);
    selectCell.append(checkbox);

    const nameCell = document.createElement("td");
    nameCell.textContent = contactName(contact);
    const emailCell = document.createElement("td");
    emailCell.textContent = contact.email;

    const actionsCell = document.createElement("td");
    actionsCell.className = "text-end text-nowrap";
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "btn btn-sm btn-outline-primary me-2";
    editButton.textContent = "Редагувати";
    editButton.addEventListener("click", () => openContactForm(contact));
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn btn-sm btn-outline-danger";
    deleteButton.textContent = "Видалити";
    deleteButton.addEventListener("click", () => deleteContact(contact));
    actionsCell.append(editButton, deleteButton);
    row.append(selectCell, nameCell, emailCell, actionsCell);
    contactsBody.append(row);
  });
}

function openContactForm(contact) {
  document.querySelector("#contact-form").reset();
  document.querySelector("#contact-id").value = contact ? contact._id : "";
  document.querySelector("#contact-modal-title").textContent = contact ? "Редагувати адресу" : "Нова адреса";
  document.querySelector("#last-name").value = contact ? contact.lastName : "";
  document.querySelector("#first-name").value = contact ? contact.firstName : "";
  document.querySelector("#middle-name").value = contact ? contact.middleName : "";
  document.querySelector("#email").value = contact ? contact.email : "";
  contactModal.show();
}

async function deleteContact(contact) {
  if (!window.confirm(`Видалити контакт ${contactName(contact)} (${contact.email})?`)) return;
  try {
    await request(`/api/contacts/${contact._id}`, { method: "DELETE" });
    await loadContacts();
    showNotice("Контакт видалено.");
  } catch (error) {
    showNotice(error.message, "danger");
  }
}

async function loadCampaigns() {
  const campaigns = await request("/api/campaigns");
  const history = document.querySelector("#campaign-history");
  history.replaceChildren();
  if (campaigns.length === 0) {
    const empty = document.createElement("p");
    empty.className = "text-secondary mb-0";
    empty.textContent = "Симуляцій поки немає.";
    history.append(empty);
    return;
  }

  const list = document.createElement("div");
  list.className = "list-group list-group-flush";
  campaigns.forEach((campaign) => {
    const item = document.createElement("div");
    item.className = "list-group-item px-0";
    const heading = document.createElement("div");
    heading.className = "d-flex flex-wrap justify-content-between gap-2";
    const subject = document.createElement("strong");
    subject.textContent = campaign.subject;
    const date = document.createElement("span");
    date.className = "text-secondary small";
    date.textContent = new Date(campaign.simulatedAt).toLocaleString("uk-UA");
    const details = document.createElement("p");
    details.className = "mb-0 text-secondary";
    details.textContent = `Симульовано для ${campaign.recipients.length} адресат(ів); реальні листи не надсилалися.`;
    heading.append(subject, date);
    item.append(heading, details);
    list.append(item);
  });
  history.append(list);
}

document.querySelector("#add-contact").addEventListener("click", () => openContactForm(null));

document.querySelector("#contact-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = document.querySelector("#contact-id").value;
  const contact = {
    lastName: document.querySelector("#last-name").value,
    firstName: document.querySelector("#first-name").value,
    middleName: document.querySelector("#middle-name").value,
    email: document.querySelector("#email").value,
  };
  try {
    await request(id ? `/api/contacts/${id}` : "/api/contacts", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(contact),
    });
    contactModal.hide();
    await loadContacts();
    showNotice(id ? "Контакт оновлено." : "Контакт додано.");
  } catch (error) {
    showNotice(error.message, "danger");
  }
});

document.querySelector("#template").addEventListener("change", (event) => {
  const template = templates[event.target.value];
  if (!template) return;
  document.querySelector("#subject").value = template.subject;
  document.querySelector("#body").value = template.body;
});

document.querySelector("#select-all").addEventListener("change", (event) => {
  document.querySelectorAll(".contact-select").forEach((checkbox) => {
    checkbox.checked = event.target.checked;
  });
});

contactsBody.addEventListener("change", (event) => {
  if (event.target.matches(".contact-select") && !event.target.checked) {
    document.querySelector("#select-all").checked = false;
  }
});

document.querySelector("#campaign-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const contactIds = Array.from(document.querySelectorAll(".contact-select:checked"))
    .map((checkbox) => checkbox.closest("tr").dataset.id);
  try {
    const result = await request("/api/campaigns/simulate", {
      method: "POST",
      body: JSON.stringify({
        subject: document.querySelector("#subject").value,
        body: document.querySelector("#body").value,
        contactIds,
      }),
    });
    await loadCampaigns();
    showNotice(result.message);
  } catch (error) {
    showNotice(error.message, "danger");
  }
});

Promise.all([loadContacts(), loadCampaigns()]).catch((error) => showNotice(error.message, "danger"));
