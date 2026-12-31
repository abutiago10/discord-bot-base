const { PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: 'unban',
    description: 'Unban a user from the server',
    options: [
        {
            name: 'user_id',
            description: 'The ID of the user to unban',
            type: 3, // STRING
            required: true,
        },
        {
            name: 'reason',
            description: 'The reason for the unban',
            type: 3, // STRING
        },
    ],
    async execute({interaction, client, args = [], message}) {
        const isSlash = !!interaction;

        const hasPermissions = isSlash
            ? interaction.memberPermissions?.has(PermissionFlagsBits.BanMembers)
            : message.member.permissions.has(PermissionFlagsBits.BanMembers);
        if(!hasPermissions) {
            return (message || interaction).reply('You do not have permission to use this command.');
        }

        const userId = isSlash
            ? interaction.options.getString('user_id')
            : args[0];
        const reason = isSlash
            ? interaction.options.getString('reason') || 'No reason provided'
            : args.slice(1).join(' ') || 'No reason provided';

        if(!userId) {
            return (message || interaction).reply('Please specify a user ID to unban.');
        }

        try {
            const guild = isSlash ? interaction.guild : message.guild;
            await guild.bans.remove(userId, reason);

            return isSlash
                ? interaction.reply(`Successfully unbanned user with ID ${userId} for reason: ${reason}`)
                : message.reply(`Successfully unbanned user with ID ${userId} for reason: ${reason}`);
        } catch (error) {
            console.error(`Error unbanning user with ID ${userId}:`, error);
            return (message || interaction).reply('There was an error trying to unban that user.');
        }

    }
}