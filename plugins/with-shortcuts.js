const fs = require('fs');
const path = require('path');
const { IOSConfig } = require('expo/config-plugins');

/** Siri only finds shortcuts that are compiled into the app itself, so this adds these two files to its Xcode target. */
const FILES = ['targets/widget/KickThatIntents.swift', 'native/KickThatShortcuts.swift'];

module.exports = (config) =>
  FILES.reduce(
    (next, file) =>
      IOSConfig.XcodeProjectFile.withBuildSourceFile(next, {
        filePath: path.basename(file),
        contents: fs.readFileSync(path.join(__dirname, '..', file), 'utf8'),
        overwrite: true,
      }),
    config,
  );
