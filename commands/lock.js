const { PermissionFlagsBits } = require("discord.js");

module.exports = {
    name: "lock",
    description: "Lock a channel",
    options: [
        {
            name: "channel",
            description: "The channel to lock",
        },
    ],
    async execute({interaction, client, args = [], message}) {
        const isSlash = !!interaction;
        const channel = isSlash
            ? interaction.options.getChannel('channel') || interaction.channel
            : message.mentions.channels.first() || message.channel;

        const hasPermissions = isSlash
            ? interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)
            : message.member.permissions.has(PermissionFlagsBits.ManageChannels);
        if(!hasPermissions) {
            return (message || interaction).reply('You do not have permission to use this command.');
        }

        try {
            await channel.permissionOverwrites.edit(channel.guild.roles.everyone, { SendMessages: false });
            return (message || interaction).reply(`🔒 Successfully locked ${channel}.`);
        } catch (error) {
            console.error(`Error locking channel ${channel.name}:`, error);
            return (message || interaction).reply('There was an error trying to lock that channel.');
        }
    }
}