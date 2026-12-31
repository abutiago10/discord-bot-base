const { Database } = require('st.db');
const settingsDb = new Database('./database/settings.json');  
const { PermissionFlagsBits } = require('discord.js');

const validStatusTypes = ['PLAYING', 'STREAMING', 'LISTENING', 'WATCHING', 'COMPETING'];

module.exports = {
    name: 'setstatus',
    description: 'Set the bot status',
    options: [
        {
            name: 'status_text',
            description: 'The status text to set',
            type: 3, //STRING
            required: true,
        },
        {
            name: 'status_type',
            description: 'The status type to set (PLAYING, STREAMING, LISTENING, WATCHING, COMPETING)',
            type: 3, //STRING
            required: false,
            choices: validStatusTypes.map(type => ({ name: type, value: type })),
        }
    ],
    async execute({interaction, client, args = [], message}) {
        const isSlash = !!interaction;

        const hasPermissions = isSlash
            ? interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)
            : message.member.permissions.has(PermissionFlagsBits.Administrator);
        if(!hasPermissions) {
            return (message || interaction).reply('You do not have permission to use this command.');
        }

        const statusType = isSlash
            ? interaction.options.getString('status_type') || 'WATCHING'
            : validStatusTypes.includes(args[0]?.toUpperCase())
                ? args[0].toUpperCase()
                : 'WATCHING';
        const statusText = isSlash
            ? interaction.options.getString('status_text')
            : args.slice(validStatusTypes.includes(args[0]?.toUpperCase()) ? 1 : 0).join(' ');
        
        if(!statusText) {
            return (message || interaction).reply('Please provide a status text.');
        }

        //set status
        settingsDb.set('status', {
            text: statusText,
            type: statusType.toUpperCase()
        });

        return isSlash ? interaction.reply(`Bot status updated to: ${statusType} ${statusText}`) : message.reply(`Bot status updated to: ${statusType} ${statusText}`);
    
    },
}