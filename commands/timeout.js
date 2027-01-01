const { PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: "timeout",
    description: "Timeout a user from the server",
    options: [
        {
            name: "user",
            description: "The user to timeout",
            type: 6, // USER
            required: true,
        },
        {
            name: "duration",
            description: "The duration of the timeout in minutes",
            type: 4, // INTEGER
            required: true,
        },
        {
            name: "reason",
            description: "The reason for the timeout",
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

        const usertoTImeout = isSlash
            ? interaction.options.getUser('user')
            : message.mentions.users.first() || client.users.cache.get(args[0]);
        const duration = isSlash
            ? interaction.options.getInteger('duration')
            : parseInt(args[1]);
        const reason = isSlash
            ? interaction.options.getString('reason') || 'No reason provided'
            : args.slice(2).join(' ') || 'No reason provided';

        if(!usertoTImeout) {
            return (message || interaction).reply('Please specify a user to timeout.');
        }

        if(!Number.isInteger(duration) || duration < 1 || duration > 40320) { // 40320 minutes = 28 days
            return (message || interaction).reply('Please specify a valid duration in minutes (1-40320).');
        }

        const guild = isSlash ? interaction.guild : message.guild;

        const memberToTimeout = isSlash
            ? interaction.guild.members.cache.get(usertoTImeout.id)
            : message.guild.members.cache.get(usertoTImeout.id);

        if(!memberToTimeout) {
            return (message || interaction).reply('The specified user is not a member of this server.');
        }

        try {
            await memberToTimeout.timeout(duration * 60 * 1000, reason); // duration in milliseconds
            return (message || interaction).reply(`Successfully timed out ${usertoTImeout.tag} for ${duration} minutes for reason: ${reason}`);
        } catch (error) {
            console.error(error);
            return (message || interaction).reply('An error occurred while trying to timeout the user.');
        }
    }
};