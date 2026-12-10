// electron-builder afterPack hook: writes the StageCue AV icon into the Windows .exe.
// `win.signAndEditExecutable` is off (it avoids the winCodeSign symlink failure without
// Developer Mode), and that also skips the builder's own icon step, so rcedit does it here.
const path = require('node:path');

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return;
  const loaded = require('rcedit');
  const rcedit = typeof loaded === 'function' ? loaded : loaded.rcedit;
  const exe = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.exe`);
  const icon = path.join(context.packager.projectDir, 'build', 'icon.ico');
  await rcedit(exe, { icon });
  console.log(`  • StageCue icon written into ${path.basename(exe)}`);
};
