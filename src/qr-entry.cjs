const core = require('qrcode/lib/core/qrcode');
const svg = require('qrcode/lib/renderer/svg-tag');
module.exports = url => {
  const image = svg.render(core.create(url, {errorCorrectionLevel:'M'}), {width:352,margin:4});
  return 'data:image/svg+xml;base64,'+Buffer.from(image).toString('base64');
};
