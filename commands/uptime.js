// server uptime command

const { PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: "uptime",
    description: "Get the bot's uptime",
    async execute({interaction, client, args = [], message}) {
        const isSlash = !!interaction;

        // no permission needed you can change that btw

        const uptime = client.uptime; // in milliseconds
        const uptimeSeconds = Math.floor(uptime / 1000) % 60;
        const uptimeMinutes = Math.floor(uptime / (1000 * 60)) % 60;
        const uptimeHours = Math.floor(uptime / (1000 * 60 * 60)) % 24;
        const uptimeDays = Math.floor(uptime / (1000 * 60 * 60 * 24)); // to show i n the embed

        const uptimeString = `${uptimeDays}d ${uptimeHours}h ${uptimeMinutes}m ${uptimeSeconds}s`;

        return (message || interaction).reply(`Bot Uptime: ${uptimeString}`);
    }
}