const { PermissionFlagsBits } = require('discord.js');
const { Database } = require('st.db');
const warnsDb = new Database('./database/warns.json');

module.exports = {
    name: "warn",
    description: "Warn a user in the server",
    options: [
        {
            name: "user",
            description: "The user to warn",
            type: 6, // USER
            required: true,
        },
        {
            name: "reason",
            description: "The reason for the warning",
            type: 3, // STRING
            required: false,
        }
    ],
    async execute({interaction, client, args = [], message}) {
        const isSlash = !!interaction;
        const hasPermissions = isSlash
            ? interaction.memberPermissions?.has(PermissionFlagsBits.KickMembers)
            : message.member.permissions.has(PermissionFlagsBits.KickMembers);
        if(!hasPermissions) return (message || interaction).reply('You do not have permission to use this command.');

        const userToWarn = isSlash
            ? interaction.options.getUser('user')
            : message.mentions.users.first() || client.users.cache.get(args[0]);
        const reason = isSlash
            ? interaction.options.getString('reason') || 'No reason provided'
            : args.slice(1).join(' ') || 'No reason provided';

        if(!userToWarn) return (message || interaction).reply('Please specify a user to warn.');
        if(userToWarn.bot) return (message || interaction).reply('You cannot warn bots.');

        const guild = isSlash ? interaction.guild : message.guild;
        const memberToWarn = isSlash
            ? interaction.guild.members.cache.get(userToWarn.id)
            : message.guild.members.cache.get(userToWarn.id);

        try {
            await warnsDb.push(`${guild.id}.${userToWarn.id}`, { reason, moderator: isSlash ? interaction.user.tag : message.author.tag, timestamp: new Date().toISOString() });
            return (message || interaction).reply(`Successfully warned ${userToWarn.tag} for reason: ${reason}`);
        } catch (error) {
            console.error('Error occurred while warning user:', error);
            return (message || interaction).reply('An error occurred while warning the user.');
        }
    }
}