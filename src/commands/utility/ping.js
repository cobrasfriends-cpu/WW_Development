const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const commandPermissions = require('../../configs/command-permissions.json');
const embedSettings = require('../../configs/embed-settings.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName(commandPermissions.commands.ping.name)
        .setDescription(commandPermissions.commands.ping.description),
    
    async execute(interaction) {
        const commandConfig = commandPermissions.commands.ping;
        
        // Check if command is enabled
        if (!commandConfig.enabled) {
            return await interaction.reply({
                content: commandConfig.messages.disabled,
                ephemeral: true
            });
        }

        // Check permissions - handle both single group and multiple groups
        let hasPermission = false;
        const permissionGroups = Array.isArray(commandConfig.permissionGroup) 
            ? commandConfig.permissionGroup 
            : [commandConfig.permissionGroup];

        for (const groupName of permissionGroups) {
            const group = commandPermissions.groups[groupName];
            if (group && interaction.member.roles.cache.has(group.roleId)) {
                hasPermission = true;
                break;
            }
        }
        
        if (!hasPermission) {
            return await interaction.reply({
                content: commandConfig.messages.noPermission,
                ephemeral: true
            });
        }

        // Get initial timestamp
        const sent = await interaction.reply({
            content: commandConfig.messages.loading,
            fetchReply: true
        });

        // Calculate latencies
        const roundTripLatency = sent.createdTimestamp - interaction.createdTimestamp;
        const websocketLatency = interaction.client.ws.ping;

        // Create embed response using global embed settings and command-specific config
        const embedConfig = commandConfig.embed;
        const embed = new EmbedBuilder()
            .setTitle(embedConfig.title)
            .setColor(embedSettings.color) // Use global color
            .addFields(
                {
                    name: embedConfig.fields.roundTrip.name,
                    value: `${roundTripLatency}ms`,
                    inline: embedConfig.fields.roundTrip.inline
                },
                {
                    name: embedConfig.fields.websocket.name,
                    value: `${websocketLatency}ms`,
                    inline: embedConfig.fields.websocket.inline
                },
                {
                    name: embedConfig.fields.status.name,
                    value: getLatencyStatus(roundTripLatency, websocketLatency),
                    inline: embedConfig.fields.status.inline
                }
            );

        // Add global thumbnail if available
        if (embedSettings.thumbnail) {
            embed.setThumbnail(embedSettings.thumbnail);
        }

        // Add timestamp using global setting or command-specific setting
        if (embedSettings.timestamp || embedConfig.timestamp) {
            embed.setTimestamp();
        }

        // Add footer - prioritize command-specific settings, fallback to global
        if (embedConfig.footer && embedConfig.footer.showUser) {
            const footerText = `Requested by ${interaction.user.tag}`;
            const footerIcon = embedConfig.footer.showAvatar ? interaction.user.displayAvatarURL() : null;
            
            embed.setFooter({
                text: footerText,
                iconURL: footerIcon
            });
        } else if (embedSettings.footer) {
            // Use global footer settings
            embed.setFooter({
                text: embedSettings.footer.text,
                iconURL: embedSettings.footer.iconURL
            });
        }

        // Add global author if available
        if (embedSettings.author) {
            embed.setAuthor({
                name: embedSettings.author.name,
                iconURL: embedSettings.author.iconURL
            });
        }

        await interaction.editReply({
            content: '',
            embeds: [embed]
        });
    }
};

function getLatencyStatus(roundTrip, websocket) {
    const avgLatency = (roundTrip + websocket) / 2;
    
    if (avgLatency < 100) {
        return '🟢 Excellent';
    } else if (avgLatency < 200) {
        return '🟡 Good';
    } else if (avgLatency < 500) {
        return '🟠 Fair';
    } else {
        return '🔴 Poor';
    }
}