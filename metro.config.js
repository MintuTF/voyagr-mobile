const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  "react-dom": path.resolve(__dirname, "shimReactDom.js"), // Shim 'react-dom'
};

module.exports = withNativeWind(config, { input: "./global.css" });
