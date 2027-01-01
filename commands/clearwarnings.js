// clear user wanrings

const { PermissionFlagsBits } = require('discord.js');
const {Database} = require("st.db");
const warnsDb = new Database('./database/warns.json');  

module.exports = {
    name: "clearwarnings",
    description: "Clear all warnings for a user in the server",
    options: [
        {
            name: "user",
            description: "The user to clear warnings for",
            type: 6, // USER
            required: true,
        },
    ],
    async execute({interaction, client, args = [], message}) {
        const isSlash = !!interaction;

        const hasPermissions = isSlash
            ? interaction.memberPermissions?.has(PermissionFlagsBits.KickMembers)
            : message.member.permissions.has(PermissionFlagsBits.KickMembers);
        if(!hasPermissions) return (message || interaction).reply('You do not have permission to use this command.');

        const userToClear = isSlash
            ? interaction.options.getUser('user')
            : message.mentions.users.first() || client.users.cache.get(args[0]);
        
        if(!userToClear) return (message || interaction).reply('Please specify a user to clear warnings for.');

        const guild = isSlash ? interaction.guild : message.guild;

        try {
            await warnsDb.delete(`${guild.id}.${userToClear.id}`);
            return (message || interaction).reply(`Successfully cleared all warnings for ${userToClear.tag}.`);
        } catch (error) {
            console.error(error);
            return (message || interaction).reply('An error occurred while clearing warnings.');
        }
    }
}