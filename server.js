const express = require("express");
const mongoose = require("mongoose");
const path = require("node:path");
const { Contact, Campaign } = require("./models");

const app = express();
const port = Number(process.env.PORT) || 3000;
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mailing_list_simulator";

app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "public")));

function handleRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

app.get(
  "/api/contacts",
  handleRoute(async (_req, res) => {
    const contacts = await Contact.find()
      .sort({ lastName: 1, firstName: 1, middleName: 1 })
      .lean();
    res.json(contacts);
  })
);

app.post(
  "/api/contacts",
  handleRoute(async (req, res) => {
    const contact = await Contact.create(req.body);
    res.status(201).json(contact);
  })
);

app.put(
  "/api/contacts/:id",
  handleRoute(async (req, res) => {
    const contact = await Contact.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!contact) return res.status(404).json({ error: "Контакт не знайдено." });
    res.json(contact);
  })
);

app.delete(
  "/api/contacts/:id",
  handleRoute(async (req, res) => {
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if (!contact) return res.status(404).json({ error: "Контакт не знайдено." });
    res.status(204).end();
  })
);

app.get(
  "/api/campaigns",
  handleRoute(async (_req, res) => {
    const campaigns = await Campaign.find().sort({ simulatedAt: -1 }).limit(20).lean();
    res.json(campaigns);
  })
);

app.post(
  "/api/campaigns/simulate",
  handleRoute(async (req, res) => {
    const { subject, body, contactIds } = req.body;
    if (!Array.isArray(contactIds) || contactIds.length === 0 || contactIds.length > 500) {
      return res.status(400).json({ error: "Оберіть від 1 до 500 контактів." });
    }

    const contacts = await Contact.find({ _id: { $in: contactIds } })
      .sort({ lastName: 1, firstName: 1, middleName: 1 })
      .lean();
    if (contacts.length !== new Set(contactIds).size) {
      return res.status(400).json({ error: "Список контактів містить невідомі або повторні записи." });
    }

    const recipients = contacts.map((contact) => ({
      name: [contact.firstName, contact.middleName, contact.lastName].filter(Boolean).join(" "),
      email: contact.email,
    }));
    const campaign = await Campaign.create({ subject, body, recipients });

    res.status(201).json({
      message: `Симуляцію завершено. Реальні листи не надсилалися; адресатів: ${recipients.length}.`,
      campaign,
    });
  })
);

app.use((error, _req, res, _next) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: error.message });
  }
  if (error.code === 11000) {
    return res.status(409).json({ error: "Контакт із такою адресою вже існує." });
  }
  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: "Некоректний ідентифікатор." });
  }
  console.error(error);
  res.status(500).json({ error: "Внутрішня помилка сервера." });
});

mongoose
  .connect(mongoUri)
  .then(() => {
    app.listen(port, () => {
      console.log(`Застосунок доступний за адресою http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Не вдалося підключитися до MongoDB:", error.message);
    process.exitCode = 1;
  });
