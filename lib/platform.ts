const rules: [RegExp, string][] = [
  [/\.(exe|msi|msix)$|windows|win(32|64)/i, "Windows"],
  [/\.(dmg|pkg)$|macos|darwin|osx/i, "macOS"],
  [/\.(deb|rpm|appimage|snap|flatpak)$|linux/i, "Linux"],
  [/\.apk$|android/i, "Android"],
];

/** Best-effort platform from a release file's name; "" when unknown. */
export const platformOf = (filename: string) =>
  rules.find(([re]) => re.test(filename))?.[1] ?? "";
