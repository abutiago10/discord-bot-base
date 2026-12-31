//clear chat , delete messages, optinal: nuumber of messages to delete

const { Database } = require("st.db");
const settingsDb = new Database('./database/settings.json');
const { PermissionFlagsBits } = require("discord.js");

module.exports = {
    name: "clear",
    description: "Clear chat messages",
    options: [
        {
            name: "amount",
            description: "The number of messages to delete",
            type: 4, // INTEGER
            required: false,
        },
    ],
    async execute({interaction, client, args = [], message}) {
        const hasPermissions = interaction
            ? interaction.memberPermissions?.has(PermissionFlagsBits.ManageMessages)
            : message.member.permissions.has(PermissionFlagsBits.ManageMessages);
        if(!hasPermissions) {
            return (message || interaction).reply('You do not have permission to use this command.');
        };

        const maxAmount = settingsDb.get('clear_max_amount') || 100;
        const isSlash = !!interaction;
        const amount = isSlash
            ? interaction.options.getInteger('amount') || minAmount
            : parseInt(args[0]) || minAmount;
        
        if(amount < 1) amout = 1;
        if(amount > maxAmount) amount = maxAmount; //set min and max

        try {
            const channel = isSlash ? interaction.channel : message.channel;
            await channel.bulkDelete(amount + 1, true); //+1 to include the comamnd message
            return (message || interaction).channel.send(`Successfully deleted ${amount} messages.`).then(msg => {
                setTimeout(() => {
                    msg.delete().catch(err => console.error('Error deleting confirmation message:', err));
                }, 2000); // Delete the confirmation message after 2 seconds to keep the caht clean
            });
        } catch (error) {
            console.error(`Error deleting messages:`, error);
            return (message || interaction).reply('There was an error trying to delete messages.');
        }
    }
};