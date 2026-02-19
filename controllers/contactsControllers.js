import contactsService from '../services/contactsServices.js';

export const getAllContacts = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, favorite } = req.query;
    const parsedFavorite =
      favorite === undefined
        ? undefined
        : favorite === 'true'
          ? true
          : favorite === 'false'
            ? false
            : undefined;

    const contacts = await contactsService.listContacts({
      owner: req.user.id,
      page,
      limit,
      favorite: parsedFavorite,
    });
    res.status(200).json(contacts);
  } catch (error) {
    next(error);
  }
};

export const getOneContact = async (req, res, next) => {
  try {
    const { id } = req.params;
    const contact = await contactsService.getContactById(id, req.user.id);

    if (!contact) {
      return res.status(404).json({ message: 'Not found' });
    }

    res.status(200).json(contact);
  } catch (error) {
    next(error);
  }
};

export const deleteContact = async (req, res, next) => {
  try {
    const { id } = req.params;
    const removed = await contactsService.removeContact(id, req.user.id);

    if (!removed) {
      return res.status(404).json({ message: 'Not found' });
    }

    res.status(200).json(removed);
  } catch (error) {
    next(error);
  }
};

export const createContact = async (req, res, next) => {
  try {
    const created = await contactsService.addContact({
      ...req.body,
      owner: req.user.id,
    });
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
};

export const updateContact = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await contactsService.updateContactById(
      id,
      req.user.id,
      req.body
    );

    if (!updated) {
      return res.status(404).json({ message: 'Not found' });
    }

    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

export const updateFavoriteStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await contactsService.updateStatusContact(
      id,
      req.user.id,
      req.body
    );

    if (!updated) {
      return res.status(404).json({ message: 'Not found' });
    }

    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};
