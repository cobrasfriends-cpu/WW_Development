const botConfig = require('../configs/bot-settings.json');
const { displayInviteLink } = require('../utils/invite-generator');

module.exports = {
    name: 'ready',
    once: true,
    async execute(client) {
        console.log(`Ready! Logged in as ${client.user.tag}`);
        
        // Display the invite link with options from config
        const options = botConfig.startupOptions || {};
        displayInviteLink(client, options);
        
        const presenceTypes = {
            0: 'online',
            1: 'idle',
            2: 'dnd',
            3: 'invisible'
        };
        
        try {
            // First clear any existing presence
            await client.user.setPresence({ activities: [], status: 'invisible' });

            // Then set the new presence after a short delay
            setTimeout(async () => {
                await client.user.setPresence({
                    activities: [
                        {
                            name: botConfig.Status.text,
                            type: botConfig.Status.type,
                        },
                    ],
                    status: presenceTypes[botConfig.presence]
                });
            }, 1000);
        } catch (error) {
            console.error('Error setting bot presence:', error);
        }
    },
};
