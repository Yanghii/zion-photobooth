// Gắn icon + thông tin phiên bản cho Photobooth.exe bằng JS thuần (không cần Wine)
const fs = require('fs'), path = require('path');
exports.default = async function (ctx) {
  if (ctx.electronPlatformName !== 'win32') return;
  const ResEdit = await import('resedit');
  const pngToIco = (await import('png-to-ico')).default;
  const exe = path.join(ctx.appOutDir, (ctx.packager.platformSpecificBuildOptions.executableName || 'ZionPhotobooth') + '.exe');
  const data = fs.readFileSync(exe);
  const pe = ResEdit.NtExecutable.from(data, { ignoreCert: true });
  const res = ResEdit.NtExecutableResource.from(pe);
  const icoBuf = await pngToIco(path.join(__dirname, 'icon.png'));
  const ico = ResEdit.Data.IconFile.from(icoBuf);
  const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
  const gid = groups.length ? groups[0].id : 1, lang = groups.length ? groups[0].lang : 1033;
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, gid, lang, ico.icons.map(i => i.data));
  const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
  if (vi) {
    const v = ctx.packager.appInfo.version.split('.').map(Number);
    vi.setFileVersion(v[0], v[1], v[2], 0); vi.setProductVersion(v[0], v[1], v[2], 0);
    vi.setStringValues({ lang: 1033, codepage: 1200 }, { FileDescription: 'Zion Photobooth', ProductName: 'Zion Photobooth', CompanyName: 'Zion Photobooth', InternalName: 'ZionPhotobooth', OriginalFilename: 'ZionPhotobooth.exe', LegalCopyright: '© 2026' });
    vi.outputToResourceEntries(res.entries);
  }
  res.outputResource(pe);
  fs.writeFileSync(exe, Buffer.from(pe.generate()));
};
