const { PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: "hide",
    description: "Hide a channel from everyone role",
    options: [
        {
            name: 'channel',
            description: "channel tp hide",
            type: 7, //chaneel
            required: false,
        }
    ],

    async execute({interaction, client, args = [], message}) {
        const isSlash = !!interaction;

        const hasPermission = isSlash
            ? interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)
            : message.member.permissions.has(PermissionFlagsBits.ManageChannels)

        if(!hasPermission) return (message || interaction).reply('no permission baby');

        const guild = isSlash ? interaction.guild : message.guild;

        const channel = isSlash
            ? interaction.options.getChannel('channel') || interaction.channel
            : message.mentions.channels.first() || client.channels.cache.get(args[0]) || message.channel;

        try {
            await channel.permissionOverwrites.edit(
                guild.roles.everyone,
                { ViewChannel: false } 
            );

            return (message || channel).reply('done') //ill chnage later

        } catch (err) {
            console.error('in hide channel: ', err)
            
            return(message || interaction).reply('failed champ')
        } //todo
    }
}