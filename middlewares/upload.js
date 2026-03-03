import multer from 'multer';
import path from 'path';

const tempDir = path.resolve('temp');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, tempDir);
  },
  filename: (req, file, cb) => {
    // Keep original name in temp; we'll generate a unique name on move
    cb(null, file.originalname);
  },
});

const upload = multer({ storage });

export default upload;
