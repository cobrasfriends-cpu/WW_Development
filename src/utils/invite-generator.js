const botConfig = require('../configs/bot-settings.json');
const fs = require('fs');
const path = require('path');
const { EmbedBuilder } = require('discord.js');

/**
 * Gets all loaded events from the events directory
 * @returns {Array} Array of event names
 */
function getLoadedEvents() {
    const events = [];
    try {
        const eventItems = fs.readdirSync('./src/events');
        
        for (const item of eventItems) {
            const itemPath = path.join('./src/events', item);
            const stats = fs.statSync(itemPath);
            
            if (stats.isDirectory()) {
                const eventFiles = fs.readdirSync(itemPath).filter(file => file.endsWith('.js'));
                for (const file of eventFiles) {
                    events.push(`${item}/${file.replace('.js', '')}`);
                }
            } else if (itemPath.endsWith('.js')) {
                events.push(item.replace('.js', ''));
            }
        }
    } catch (error) {
        console.error('Error reading events directory:', error.message);
    }
    return events;
}

/**
 * Gets all loaded commands from the commands directory
 * @returns {Array} Array of command folder/file names
 */
function getLoadedCommands() {
    const commands = [];
    try {
        const commandFolders = fs.readdirSync('./src/commands');
        
        for (const folder of commandFolders) {
            const commandFiles = fs.readdirSync(`./src/commands/${folder}`).filter(file => file.endsWith('.js'));
            for (const file of commandFiles) {
                commands.push(`${folder}/${file.replace('.js', '')}`);
            }
        }
    } catch (error) {
        console.error('Error reading commands directory:', error.message);
    }
    return commands;
}

/**
 * Checks API status and returns status info
 * @returns {Object} API status information
 */
function checkApiStatus() {
    const isEnabled = botConfig.api;
    const port = botConfig.apiPort || 3001;
    
    return {
        enabled: isEnabled,
        port: port,
        status: isEnabled ? `✅ Enabled on port ${port}` : '❌ Disabled',
        message: isEnabled ? `API Enabled and listening on port ${port}` : 'API is disabled in the config file'
    };
}

/**
 * Creates an embed with bot startup information
 * @param {Client} client - The Discord client instance
 * @param {Object} options - Display options
 * @returns {EmbedBuilder} The embed with bot information
 */
function createStartupEmbed(client, options = {}) {
    const clientId = botConfig.ClientID || '1391858755766845480';
    const inviteLink = `https://discord.com/api/oauth2/authorize?client_id=${clientId}&permissions=8&scope=bot%20applications.commands`;
    
    const loadedEvents = getLoadedEvents();
    const loadedCommands = getLoadedCommands();
    const apiStatus = checkApiStatus();
    
    const embed = new EmbedBuilder()
        .setTitle('🚀 Bot Successfully Started!')
        .setColor(botConfig.embedColor || '#00ff00')
        .setTimestamp();

    // Bot info section
    if (options.showBotInfo !== false) {
        embed.addFields({
            name: '🤖 Bot Information',
            value: `**Bot:** ${client.user.tag}\n**Client ID:** ${clientId}\n**Servers:** ${client.guilds.cache.size}\n**Users:** ${client.users.cache.size}`,
            inline: false
        });
    }

    // API status section
    if (options.showApiStatus !== false) {
        embed.addFields({
            name: '🌐 API Status',
            value: apiStatus.status,
            inline: true
        });
    }

    // Events section
    if (options.showEvents !== false) {
        const eventsList = loadedEvents.length > 0 
            ? loadedEvents.map(event => `✅ ${event}`).join('\n')
            : '❌ No events found';
        
        embed.addFields({
            name: `📅 Loaded Events (${loadedEvents.length})`,
            value: eventsList.length > 1024 ? `${eventsList.substring(0, 1020)}...` : eventsList,
            inline: true
        });
    }

    // Commands section
    if (options.showCommands !== false) {
        const commandsList = loadedCommands.length > 0 
            ? loadedCommands.map(command => `✅ ${command}`).join('\n')
            : '❌ No commands found';
        
        embed.addFields({
            name: `⚡ Loaded Commands (${loadedCommands.length})`,
            value: commandsList.length > 1024 ? `${commandsList.substring(0, 1020)}...` : commandsList,
            inline: true
        });
    }

    // Invite link section
    if (options.showInviteLink !== false) {
        embed.addFields({
            name: '📋 Invite Link',
            value: `[Add Bot to Server](${inviteLink})\n*Administrator Permissions*`,
            inline: false
        });
    }

    // Summary section
    if (options.showSummary !== false) {
        const apiText = apiStatus.enabled ? `API: Port ${apiStatus.port}` : 'API: Disabled';
        embed.addFields({
            name: '📈 Summary',
            value: `${loadedEvents.length} Events | ${loadedCommands.length} Commands | ${client.guilds.cache.size} Servers | ${apiText}`,
            inline: false
        });
    }

    return embed;
}

/**
 * Sends startup embed to specified channel
 * @param {Client} client - The Discord client instance
 * @param {Object} options - Display options
 */
async function sendStartupEmbed(client, options = {}) {
    if (!botConfig.startupChannel || !botConfig.sendStartupEmbed) {
        return;
    }

    try {
        const channel = await client.channels.fetch(botConfig.startupChannel);
        if (!channel) {
            console.error('❌ Startup channel not found');
            return;
        }

        const embed = createStartupEmbed(client, options);
        await channel.send({ embeds: [embed] });
        console.log(`✅ Startup embed sent to ${channel.name}`);
    } catch (error) {
        console.error('❌ Error sending startup embed:', error.message);
    }
}

/**
 * Generates and displays the bot invite link in the console
 * @param {Client} client - The Discord client instance
 * @param {Object} options - Display options
 */
function displayInviteLink(client, options = {}) {
    // Use the client ID from config or fallback to the specific one you provided
    const clientId = botConfig.ClientID || '1391858755766845480';
    
    // Generate invite link with administrator permissions (permission value 8 = administrator)
    const inviteLink = `https://discord.com/api/oauth2/authorize?client_id=${clientId}&permissions=8&scope=bot%20applications.commands`;
    
    // Get loaded events and commands
    const loadedEvents = getLoadedEvents();
    const loadedCommands = getLoadedCommands();
    const apiStatus = checkApiStatus();
    
    console.log('\n' + '━'.repeat(80));
    console.log('🚀 BOT SUCCESSFULLY STARTED!');
    console.log('━'.repeat(80));
    
    // Bot info section
    if (options.showBotInfo !== false) {
        console.log(`🤖 Bot: ${client.user.tag}`);
        console.log(`🆔 Client ID: ${clientId}`);
        console.log(`📊 Servers: ${client.guilds.cache.size}`);
        console.log(`👥 Users: ${client.users.cache.size}`);
        console.log('━'.repeat(80));
    }
    
    // API status section
    if (options.showApiStatus !== false) {
        console.log('🌐 API STATUS:');
        console.log(`   ${apiStatus.message}`);
        console.log('━'.repeat(80));
    }
    
    // Display loaded events
    if (options.showEvents !== false) {
        console.log('📅 LOADED EVENTS:');
        if (loadedEvents.length > 0) {
            loadedEvents.forEach(event => {
                console.log(`   ✅ ${event}`);
            });
        } else {
            console.log('   ❌ No events found');
        }
        console.log('━'.repeat(80));
    }
    
    // Display loaded commands
    if (options.showCommands !== false) {
        console.log('⚡ LOADED COMMANDS:');
        if (loadedCommands.length > 0) {
            loadedCommands.forEach(command => {
                console.log(`   ✅ ${command}`);
            });
        } else {
            console.log('   ❌ No commands found');
        }
        console.log('━'.repeat(80));
    }
    
    // Invite link section
    if (options.showInviteLink !== false) {
        console.log('📋 INVITE LINK (Administrator Permissions):');
        console.log(`🔗 ${inviteLink}`);
        console.log('━'.repeat(80));
        console.log('💡 Copy the link above to add this bot to your Discord server!');
        console.log('💡 Make sure you have "Manage Server" permissions in the target server!');
        console.log('━'.repeat(80));
    }
    
    // Summary section
    if (options.showSummary !== false) {
        const apiText = apiStatus.enabled ? `API: Port ${apiStatus.port}` : 'API: Disabled';
        console.log(`📈 SUMMARY: ${loadedEvents.length} Events | ${loadedCommands.length} Commands | ${client.guilds.cache.size} Servers | ${apiText}`);
        console.log('━'.repeat(80) + '\n');
    }

    // Send embed to channel if enabled
    if (botConfig.sendStartupEmbed) {
        sendStartupEmbed(client, options);
    }
}

/**
 * Generates invite link with custom permissions
 * @param {string} clientId - The bot's client ID
 * @param {string|number} permissions - Permission bitfield (default: 8 for administrator)
 * @returns {string} The generated invite link
 */
function generateInviteLink(clientId = null, permissions = 8) {
    const id = clientId || botConfig.ClientID || '1391858755766845480';
    return `https://discord.com/api/oauth2/authorize?client_id=${id}&permissions=${permissions}&scope=bot%20applications.commands`;
}

module.exports = {
    displayInviteLink,
    generateInviteLink,
    getLoadedEvents,
    getLoadedCommands,
    createStartupEmbed,
    sendStartupEmbed,
    checkApiStatus
};