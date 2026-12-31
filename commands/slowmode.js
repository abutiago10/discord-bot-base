//slowmod a channel command

const { PermissionFlagsBits } = require("discord.js");
module.exports = {
    name: "slowmode",
    description: "slowmod a channel",
    options: [
        {
            name: "channel",
            description: "The channel to slowmod",
            type: 7,
            requried: false,
        },
        {
            name: "seconds",
            description: "sllowmod duraton in seconds, 0 to discable",
            type: 4 ,
            requried: true,
            min_value: 0,
            max_value: 21600 // max from dis
        },
    ], 

    async execute({ interaction, client, args = [], message }) {
        const isSlash = !!interaction;

        const hasPermission = isSlash
            ? interaction.memberPermission?.has(PermissionFlagsBits.ManageChannels)
            : message.member.permissions.has(PermissionFlagsBits.ManageChannels);
            
        if(!hasPermission) {
            return (message || interaction).reply('You dont have permission to use this commadn');
        }

        const seconds = isSlash
            ? interaction.options.getInteger('seconds')
            : parseInt(args[0])

        const channel = isSlash
            ? interaction.options.getChannel('channel') || interaction.channel
            : message.mentions.channels.first() || client.channels.cache.get(args[1]) || message.channel;

        if(!Number.isInteger(seconds) || seconds < 0 || seconds > 21600) { //same as up, change both 
            return(message || interaction).reply('slowmod must be between 0 and 21600 seconds');    
        }

        if(!channel.setRateLimitPerUser) {
            return (message || interaction).reply('slowmod is not working here fuck off')
        }

        try {
            await channel.setRateLimitPerUser(seconds);

            const result = seconds === 0
                ? `slowmode disabled in ${channel}`
                : `slow mode set to ${seconds } in ${channel}`

            return (message || interaction).reply(result);
        } catch (err) {
            console.error(err);
            return (message || interaction).reply('error bro slowmod: ', err)
        }
 

    }
}