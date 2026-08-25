const path = require('path');

module.exports = {
  PORT: process.env.PORT || 4000,
  APP_NAME: 'Safe Surfing for Kids (YouTube Kids Edition)',
  VERSION: '2.0.0',
  DATA_DIR: path.join(__dirname, 'data'),
  PUBLIC_DIR: path.join(__dirname, '../public'),
  PARENT_DEFAULT_PIN: '1234',
  MAX_HISTORY_ENTRIES: 100,
  DEFAULT_AGE_GROUP: 'younger' // 'preschool' | 'younger' | 'older'
};
