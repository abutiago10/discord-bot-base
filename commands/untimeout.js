// chnage from time uot comand

const { PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: "untimeout",
    description: "Remove timeout from a user",
    options: [
        {
            name: "user",
            description: "The user to remove timeout from",
            type: 6, // USER
            required: true,
        },
        {
            name: "reason",
            description: "The reason for the untimeout",
            type: 3, // STRING
            required: false,
        },
    ],
    async execute({interaction, client, args = [], message}) {
        const isSlash = !!interaction;

        const hasPermissions = isSlash
            ? interaction.memberPermissions?.has(PermissionFlagsBits.ModerateMembers)
            : message.member.permissions.has(PermissionFlagsBits.ModerateMembers);

        if(!hasPermissions) {
            return (message || interaction).reply('You do not have permission to use this command.');
        }

        //prefixTimeout @user time reason

        const usertounTImeout = isSlash
            ? interaction.options.getUser('user')
            : message.mentions.users.first() || client.users.cache.get(args[0]);
        const reason = isSlash
            ? interaction.options.getString('reason') || 'No reason provided'
            : args.slice(2).join(' ') || 'No reason provided';

        if(!usertounTImeout) {
            return (message || interaction).reply('Please specify a user to remove timeout from.');
        }

        const guild = isSlash ? interaction.guild : message.guild;

        const memberTounTimeout = isSlash
            ? interaction.guild.members.cache.get(usertounTImeout.id)
            : message.guild.members.cache.get(usertounTImeout.id);

        if(!memberTounTimeout) {
            return (message || interaction).reply('The specified user is not a member of this server.');
        }

        try {
            await memberTounTimeout.timeout(null, reason); // duration in milliseconds
            return (message || interaction).reply(`Successfully removed timeout from ${usertounTImeout.tag} for reason: ${reason}`);
        } catch (error) {
            console.error(error);
            return (message || interaction).reply('An error occurred while trying to remove the timeout from the user.');
        }
    }
};