const mongoose = require("mongoose");
const { Contact } = require("./models");

const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mailing_list_simulator";

const contacts = [
  { lastName: "Коваленко", firstName: "Олена", middleName: "Ігорівна", email: "olena.kovalenko@example.invalid" },
  { lastName: "Мельник", firstName: "Андрій", middleName: "Петрович", email: "andrii.melnyk@example.invalid" },
  { lastName: "Шевченко", firstName: "Марія", middleName: "Олександрівна", email: "maria.shevchenko@example.invalid" },
  { lastName: "Бондар", firstName: "Дмитро", middleName: "Васильович", email: "dmytro.bondar@example.invalid" },
  { lastName: "Ткаченко", firstName: "Ірина", middleName: "Миколаївна", email: "iryna.tkachenko@example.invalid" },
  { lastName: "Кравчук", firstName: "Богдан", middleName: "Романович", email: "bohdan.kravchuk@example.invalid" },
  { lastName: "Олійник", firstName: "Софія", middleName: "Андріївна", email: "sofiia.oliinyk@example.invalid" },
  { lastName: "Лисенко", firstName: "Максим", middleName: "Юрійович", email: "maksym.lysenko@example.invalid" },
  { lastName: "Поліщук", firstName: "Наталія", middleName: "Степанівна", email: "nataliia.polishchuk@example.invalid" },
  { lastName: "Романенко", firstName: "Тарас", middleName: "Володимирович", email: "taras.romanenko@example.invalid" },
  { lastName: "Савченко", firstName: "Катерина", middleName: "Богданівна", email: "kateryna.savchenko@example.invalid" },
  { lastName: "Мороз", firstName: "Віктор", middleName: "Денисович", email: "viktor.moroz@example.invalid" },
  { lastName: "Павленко", firstName: "Юлія", middleName: "Тарасівна", email: "yuliia.pavlenko@example.invalid" },
  { lastName: "Гриценко", firstName: "Остап", middleName: "Миронович", email: "ostap.hrytsenko@example.invalid" },
  { lastName: "Захарченко", firstName: "Леся", middleName: "Вікторівна", email: "lesia.zakharchenko@example.invalid" },
];

async function seedContacts() {
  await mongoose.connect(mongoUri);
  const result = await Contact.bulkWrite(
    contacts.map((contact) => ({
      updateOne: {
        filter: { email: contact.email },
        update: { $setOnInsert: contact },
        upsert: true,
      },
    }))
  );
  console.log(`Додано ${result.upsertedCount} контактів; уже існувало: ${contacts.length - result.upsertedCount}.`);
}

seedContacts()
  .catch((error) => {
    console.error("Не вдалося додати тестові контакти:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
