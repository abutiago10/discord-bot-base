// list all warnings for a user in the server

const { PermissionFlagsBits } = require('discord.js');
const {Database} = require("st.db");
const warnsDb = new Database('./database/warns.json');

module.exports = {
    name: "warnings",
    description: "List all warnings for a user in the server",
    options: [
        {
            name: "user",
            description: "The user to list warnings for",
            type: 6, // USER
            required: true,
        }
    ],
    async execute({interaction, client, args = [], message}) {
        const isSlash = !!interaction;

        const hasPermissions = isSlash
            ? interaction.memberPermissions?.has(PermissionFlagsBits.KickMembers)
            : message.member.permissions.has(PermissionFlagsBits.KickMembers);
        if(!hasPermissions) return (message || interaction).reply('You do not have permission to use this command.');

        const userToList = isSlash
            ? interaction.options.getUser('user')
            : message.mentions.users.first() || client.users.cache.get(args[0]);
        
        if(!userToList) return (message || interaction).reply('Please specify a user to list warnings for.');

        const guild = isSlash ? interaction.guild : message.guild;
        
        try {
            const warnings = warnsDb.get(`${guild.id}.${userToList.id}`) || [];
            if(warnings.length === 0) {
                return (message || interaction).reply(`${userToList.tag} has no warnings.`);
            }
            return (message || interaction).reply(`${userToList.tag} has ${warnings.length} warning(s).`);
        } catch (error) {
            console.error(error);
            return (message || interaction).reply('An error occurred while fetching warnings.');
        }
    }
};