const botConfig = require('../configs/bot-settings.json');

module.exports = {
    name: 'apiPort',
    once: true,
    execute(client) {
        const check = botConfig.api;
        if (!check) {
            console.log('API is disabled in the config file');
            return {result: false, reason: 'API is not enabled in the config file'};
        }
        console.log(`API Enabled and listening on port ${botConfig.apiPort}`);
        return {result: true, reason: 'API is enabled and running'};
    }
}
