//clone of lock command but changed some stuff

const { PermissionFlagsBits } = require("discord.js");

module.exports = {
    name: "unlock",
    description: "Unlock a channel",
    options: [
        {
            name: "channel",
            description: "The channel to unlock",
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
            await channel.permissionOverwrites.edit(channel.guild.roles.everyone, { SendMessages: true });
            return (message || interaction).reply(`🔓 Successfully unlocked ${channel}.`);
        } catch (error) {
            console.error(`Error unlocking channel ${channel.name}:`, error);
            return (message || interaction).reply('There was an error trying to unlock that channel.');
        }
    }
}