//clear chat , delete messages, optinal: nuumber of messages to delete

const { Database } = require("st.db");
const settingsDb = new Database('./database/settings.json');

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
        const minAmount = settingsDb.get('clear_min_amount') || 100;
        const isSlash = !!interaction;
        const amount = isSlash
            ? interaction.options.getInteger('amount') || 100
            : parseInt(args[0]) || 100;

    }
};