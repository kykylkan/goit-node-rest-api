import { Contact } from '../models/Contact.js';

export const listContacts = async ({ owner, page = 1, limit = 20, favorite } = {}) => {
  const where = { owner };
  if (typeof favorite === 'boolean') {
    where.favorite = favorite;
  }

  const safeLimit = Number(limit) > 0 ? Number(limit) : 20;
  const safePage = Number(page) > 0 ? Number(page) : 1;
  const offset = (safePage - 1) * safeLimit;

  return Contact.findAll({ where, limit: safeLimit, offset });
};

export const getContactById = async (contactId, owner) => {
  return Contact.findOne({ where: { id: contactId, owner } });
};

export const removeContact = async (contactId, owner) => {
  const contact = await Contact.findOne({ where: { id: contactId, owner } });
  if (!contact) return null;
  await contact.destroy();
  return contact;
};

export const addContact = async (data) => {
  return Contact.create(data);
};

export const updateContactById = async (contactId, owner, data) => {
  const contact = await Contact.findOne({ where: { id: contactId, owner } });
  if (!contact) return null;
  await contact.update(data);
  return contact;
};

export const updateStatusContact = async (contactId, owner, data) => {
  const contact = await Contact.findOne({ where: { id: contactId, owner } });
  if (!contact) return null;
  await contact.update({ favorite: data.favorite });
  return contact;
};

export default {
  listContacts,
  getContactById,
  removeContact,
  addContact,
  updateContactById,
  updateStatusContact,
};
