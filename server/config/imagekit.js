import ImageKit from 'imagekit';

let imagekit = null;

const getImageKit = () => {
  if (!imagekit && process.env.IMAGEKIT_PUBLIC_KEY) {
    imagekit = new ImageKit({
      publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
      urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
    });
  }
  return imagekit;
};

export default { upload: (...args) => getImageKit()?.upload(...args), deleteFile: (...args) => getImageKit()?.deleteFile(...args) };
