// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', '@angular-devkit/build-angular'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-firefox-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-coverage'),
      require('@angular-devkit/build-angular/plugins/karma')
    ],
    client: {
      jasmine: {
        // you can add configuration options for Jasmine here
        // the possible options are listed at https://jasmine.github.io/api/edge/Configuration.html
        // for example, you can disable the random execution with `random: false`
        // or set a specific seed with `seed: 4321`
      },
      clearContext: false // leave Jasmine Spec Runner output visible in browser
    },
    jasmineHtmlReporter: {
      suppressAll: true // removes the duplicated traces
    },
    coverageReporter: {
      dir: require('path').join(__dirname, './coverage/clinical-trial-portal'),
      subdir: '.',
      reporters: [
        { type: 'html' },
        { type: 'text-summary' },
        { type: 'lcovonly' }
      ]
    },
    reporters: ['progress', 'kjhtml'],
    browsers: ['Chrome'],
    restartOnFileChange: true,
    
    // Custom browser configurations for CI/CD and headless environments
    customLaunchers: {
      // Chrome with CI/CD optimizations
      ChromeHeadlessCI: {
        base: 'ChromeHeadless',
        flags: [
          '--no-sandbox',                    // Required for Docker/CI environments
          '--disable-gpu',                   // Disable GPU hardware acceleration
          '--disable-dev-shm-usage',         // Overcome limited resource problems
          '--disable-software-rasterizer',   // Disable software rasterizer
          '--disable-extensions',            // Disable extensions
          '--disable-setuid-sandbox'         // Additional sandbox flag for CI
        ]
      },
      // Firefox headless mode
      FirefoxHeadless: {
        base: 'Firefox',
        flags: ['-headless']
      },
      // Chrome with debugging enabled
      ChromeDebug: {
        base: 'Chrome',
        flags: ['--remote-debugging-port=9333']
      }
    },
    
    // Timeout settings for slower CI environments
    browserDisconnectTimeout: 10000,
    browserDisconnectTolerance: 3,
    browserNoActivityTimeout: 60000,
    captureTimeout: 210000,
    
    // Logging level
    logLevel: config.LOG_INFO
  });
};
