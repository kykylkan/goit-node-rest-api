import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const contactsPath = path.join(__dirname, "..", "db", "contacts.json");

const readContacts = async () => {
  const data = await fs.readFile(contactsPath, "utf-8");
  return JSON.parse(data);
};

const writeContacts = async (contacts) => {
  await fs.writeFile(contactsPath, JSON.stringify(contacts, null, 2));
};

const listContacts = async () => {
  return await readContacts();
};

const getContactById = async (id) => {
  const contacts = await readContacts();
  return contacts.find((c) => c.id === id) || null;
};

const removeContact = async (id) => {
  const contacts = await readContacts();
  const index = contacts.findIndex((c) => c.id === id);
  if (index === -1) return null;

  const [removed] = contacts.splice(index, 1);
  await writeContacts(contacts);
  return removed;
};

const addContact = async ({ name, email, phone }) => {
  const contacts = await readContacts();

  const newContact = {
    id: randomUUID(),
    name,
    email,
    phone,
  };

  contacts.push(newContact);
  await writeContacts(contacts);

  return newContact;
};

const updateContact = async (id, data) => {
  const contacts = await readContacts();
  const index = contacts.findIndex((c) => c.id === id);
  if (index === -1) return null;

  const updated = { ...contacts[index], ...data };
  contacts[index] = updated;

  await writeContacts(contacts);
  return updated;
};

export default {
  listContacts,
  getContactById,
  removeContact,
  addContact,
  updateContact,
};
