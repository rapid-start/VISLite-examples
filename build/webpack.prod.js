const config = require('./webpack.config');
const path = require('path');
const TerserPlugin = require('terser-webpack-plugin');

config.mode = "production";
config.output = {
    path: path.resolve(__dirname, "../docs"),
    filename: "[name].js",
    chunkFilename: "dist/[name].js",
    assetModuleFilename: "dist/[name][ext]",
    clean: false
};
config.optimization = {
    minimizer: [new TerserPlugin({
        extractComments: false
    })]
};

module.exports = config;