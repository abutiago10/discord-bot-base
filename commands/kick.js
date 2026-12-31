const { PermissionFlagsBits } = require("discord.js");

module.exports = {
    name: "kick",
    description: "Kick a user from the server",
    options: [
        {
            name: "user",
            description: "The user to kick",
            type: 6, // USER
            required: true,
        },
    ],
    async execute({interaction, client, args = [], message}) {
        const isSlash = !!interaction;

        const hasPermissions = isSlash
            ? interaction.memberPermissions?.has(PermissionFlagsBits.KickMembers)
            : message.member.permissions.has(PermissionFlagsBits.KickMembers);
        if(!hasPermissions) {
            return (message || interaction).reply('You do not have permission to use this command.');
        }

        const userToKick = isSlash
            ? interaction.options.getUser('user')
            : message.mentions.users.first() || client.users.cache.get(args[0]);

        if(!userToKick) {
            return (message || interaction).reply('Please specify a user to kick.');
        }

        const memberToKick = isSlash
            ? interaction.guild.members.cache.get(userToKick.id)
            : message.guild.members.cache.get(userToKick.id);

        if(!memberToKick) {
            return (message || interaction).reply('The specified user is not a member of this server.');
        }

        try {
            await memberToKick.kick();
            return (message || interaction).reply(`Successfully kicked ${userToKick.tag}.`);
        } catch (error) {
            console.error(`Error kicking user ${userToKick.tag}:`, error);
            return (message || interaction).reply('There was an error trying to kick that user.');
        }

    }
}