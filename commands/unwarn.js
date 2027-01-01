//clone of warn but changed stuff

const { PermissionFlagsBits } = require('discord.js');
const { Database } = require('st.db');
const warnsDb = new Database('./database/warns.json');

module.exports = {
    name: "unwarn",
    description: "Unwarn a user in the server",
    options: [
        {
            name: "user",
            description: "The user to unwarn",
            type: 6, // USER
            required: true,
        },
        {
            name: "reason",
            description: "The reason for the unwarning",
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

        const userToUnwarn = isSlash
            ? interaction.options.getUser('user')
            : message.mentions.users.first() || client.users.cache.get(args[0]);
        const reason = isSlash
            ? interaction.options.getString('reason') || 'No reason provided'
            : args.slice(1).join(' ') || 'No reason provided';

        if(!userToUnwarn) return (message || interaction).reply('Please specify a user to unwarn.');
        if(userToUnwarn.bot) return (message || interaction).reply('You cannot unwarn bots.');

        const guild = isSlash ? interaction.guild : message.guild;
        const memberToUnwarn = isSlash
            ? interaction.guild.members.cache.get(userToUnwarn.id)
            : message.guild.members.cache.get(userToUnwarn.id);

        try { //only remove 1 warn, not all of them wihtout reason or mod, just delte 1 warn
            await warnsDb.pop(`${guild.id}.${userToUnwarn.id}`);
            return (message || interaction).reply(`Successfully unwarned ${userToUnwarn.tag} for reason: ${reason}`);
        } catch (error) {
            console.error('Error occurred while unwarning user:', error);
            return (message || interaction).reply('An error occurred while unwarning the user.');
        }
    }
}