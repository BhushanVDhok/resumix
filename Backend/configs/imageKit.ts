import ImageKit from "@imagekit/nodejs";

const hasConfig = process.env.IMAGEKIT_PRIVATE_KEY;

const imageKit = hasConfig
  ? new ImageKit({
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
    })
  : null;

export default imageKit;
