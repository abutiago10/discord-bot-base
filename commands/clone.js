//clone a channel command

const { PermissionFlagsBits } = require("discord.js");
module.exports = {
    name: "clone",
    description: "Clone a channel",
    options: [
        {
            name: "channel",
            description: "The channel to clone",
            type: 7,
            required: false,
        },
    ], 

    async execute({ interaction, client, args = [], message }) {
        const isSlash = !!interaction;

        const hasPermission = isSlash
            ? interaction.memberPermission.has(PermissionFlagsBits.ManageChannels)
            : message.member.permissions.has(PermissionFlagsBits.ManageChannels);
            
        if(!hasPermission) {
            return (message || interaction).reply('You dont have permission to use this commadn');
        }

        const guild = isSlash ? interaction.guild : message.guild;

        const channel = isSlash
            ? interaction.options.getChannel('channel') || interaction.channel
            : client.channels.cache.get(args[0]) || message.mentions.channels.first() || message.channel;

        if(channel.guildId !== guild.id) {
            return (message || interaction).reply('you can only clone a channel from the same serevr !!!!!!')
        };

        try {
            const clonedChannel = await channel.clone({
                reason: `Channel cloned by ${isSlash ? interaction.user.tag : message.author.tag}`
            })

            await clonedChannel.setPosition(channel.position);

            await (message || interaction).reply(`Cloned ${channel.name} : ${clonedChannel}`) //bro put await to do another aciton
            return clonedChannel.send(`Channel cloned by ${isSlash ? interaction.user : message.user}`)
        } catch(err) {
            console.error('error cloing', err)

            return (message || interaction).reply(`error cloning bro`)
        }



    }
}