// clone of ban, just changed some suutff

const { PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: "softban",
    description: "Soft-ban a user from the server",
    options: [
        {
            name: "user",
            description: "The user to soft-ban",
            type: 6, // USER
            required: true,
        },
        {
            name: "reason",
            description: "The reason for the soft-ban",
            type: 3, // STRING
            required: false,
        }
    ],
    async execute({interaction, client, args = [], message}) {
        const isSlash = !!interaction;

        const hasPermissions = isSlash
            ? interaction.memberPermissions?.has(PermissionFlagsBits.BanMembers)
            : message.member.permissions.has(PermissionFlagsBits.BanMembers);
        if(!hasPermissions) {
            return (message || interaction).reply('You do not have permission to use this command.');
        }

        const userToBan = isSlash
            ? interaction.options.getUser('user')
            : message.mentions.users.first() || client.users.cache.get(args[0]);
        const reason = isSlash
            ? interaction.options.getString('reason') || 'No reason provided'
            : args.slice(1).join(' ') || 'No reason provided';

        if(!userToBan) {
            return (message || interaction).reply('Please specify a user to ban.');
        }

        const memberToBan = isSlash
            ? interaction.guild.members.cache.get(userToBan.id)
            : message.guild.members.cache.get(userToBan.id);

        if(!memberToBan) {
            return (message || interaction).reply('The specified user is not a member of this server.');
        }

        try {
            await memberToBan.ban({ reason, deleteMessageSeconds: 604800 });   //it bans and delets messages from the user         const guild = isSlash ? interaction.guild : message.guild;
            await guild.bans.remove(userToBan.id, 'Soft-ban: unbanning after ban');
            return (message || interaction).reply(`Successfully soft-banned ${userToBan.tag} for reason: ${reason}`);
        } catch (error) {
            console.error(`Error soft-banning user ${userToBan.tag}:`, error);
            return (message || interaction).reply('There was an error trying to soft-ban that user.');
        }

    }
}